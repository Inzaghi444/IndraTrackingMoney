import 'server-only';
import { db } from '@/lib/db';

export type TagRow = {
  id: string;
  name: string;
  /** Berapa transaksi aktif yang memakai tag ini. */
  usage: number;
};

/** Semua tag milik user, diurutkan alfabetis, beserta jumlah pemakaian. */
export async function listTags(userId: string): Promise<TagRow[]> {
  const rows = await db.tag.findMany({
    where: { userId },
    orderBy: { name: 'asc' },
    include: {
      _count: { select: { transactions: true } },
    },
  });

  return rows.map((t) => ({ id: t.id, name: t.name, usage: t._count.transactions }));
}

/** Nama-nama tag milik user (untuk autocomplete di form transaksi). */
export async function listTagNames(userId: string): Promise<string[]> {
  const rows = await db.tag.findMany({
    where: { userId },
    orderBy: { name: 'asc' },
    select: { name: true },
  });
  return rows.map((r) => r.name);
}

/** Tag untuk satu transaksi (dipakai halaman edit). */
export async function getTransactionTagNames(
  userId: string,
  transactionId: string,
): Promise<string[]> {
  const rows = await db.transactionTag.findMany({
    where: { transactionId, transaction: { userId } },
    select: { tag: { select: { name: true } } },
    orderBy: { tag: { name: 'asc' } },
  });
  return rows.map((r) => r.tag.name);
}

/**
 * Pastikan setiap nama tag punya baris `Tag` untuk user ini (buat bila belum),
 * lalu kembalikan peta nama→id. Nama dibandingkan tanpa peduli huruf besar/kecil.
 */
export async function ensureTags(userId: string, names: string[]): Promise<Map<string, string>> {
  const unique = Array.from(
    new Map(names.map((n) => [n.toLowerCase(), n])).values(),
  );
  const map = new Map<string, string>();
  if (unique.length === 0) return map;

  const existing = await db.tag.findMany({
    where: {
      userId,
      name: { in: unique, mode: 'insensitive' },
    },
    select: { id: true, name: true },
  });

  for (const t of existing) map.set(t.name.toLowerCase(), t.id);

  const toCreate = unique.filter((n) => !map.has(n.toLowerCase()));
  for (const name of toCreate) {
    const created = await db.tag.create({
      data: { userId, name },
      select: { id: true, name: true },
    });
    map.set(created.name.toLowerCase(), created.id);
  }

  return map;
}

/** Sinkronkan tag sebuah transaksi: hapus yang dilepas, tambah yang baru. */
export async function syncTransactionTags(
  userId: string,
  transactionId: string,
  names: string[],
): Promise<void> {
  const map = await ensureTags(userId, names);
  const desiredIds = Array.from(new Set(map.values()));

  await db.$transaction(async (tx) => {
    await tx.transactionTag.deleteMany({ where: { transactionId } });
    if (desiredIds.length > 0) {
      await tx.transactionTag.createMany({
        data: desiredIds.map((tagId) => ({ transactionId, tagId })),
        skipDuplicates: true,
      });
    }
  });
}
