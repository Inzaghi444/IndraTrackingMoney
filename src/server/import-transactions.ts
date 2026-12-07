import 'server-only';

import { db } from '@/lib/db';
import { fromDateString } from '@/lib/dates';
import type { ImportRowInput } from '@/lib/validators/import';

export type ImportOutcome =
  | { ok: true; imported: number; skipped: number; noCategory: number }
  | { ok: false; error: string };

type PreparedRow = {
  userId: string;
  walletId: string;
  categoryId: string | null;
  transferWalletId: string | null;
  type: 'income' | 'expense' | 'transfer';
  amount: bigint;
  occurredOn: Date;
  description: string;
  note: string | null;
};

/**
 * Inti proses impor CSV, dipisah dari server action supaya bisa diuji
 * tanpa sesi pengguna.
 *
 * Aturan yang dijaga (sesuai check constraint `chk_transaction_shape`):
 *  - income/expense wajib punya kategori
 *  - transfer wajib punya dompet tujuan yang berbeda dari dompet asal
 *  - transfer tidak boleh punya kategori
 *
 * Baris income/expense tanpa kategori yang cocok memakai kategori cadangan
 * (utamanya "Lainnya") agar tidak menggagalkan seluruh impor.
 */
export async function importTransactionsForUser(
  userId: string,
  rows: ImportRowInput[],
  options: { skipDuplicates?: boolean } = {},
): Promise<ImportOutcome> {
  const skipDuplicates = options.skipDuplicates ?? true;

  const [defaultWallet, categories, wallets] = await Promise.all([
    db.wallet.findFirst({
      where: { userId, isArchived: false, isDefault: true },
      select: { id: true },
    }),
    db.category.findMany({
      where: {
        OR: [{ userId: null }, { userId }],
        isArchived: false,
      },
      orderBy: { sortOrder: 'asc' },
      select: { id: true, name: true, type: true },
    }),
    db.wallet.findMany({
      where: { userId, isArchived: false },
      select: { id: true, name: true },
    }),
  ]);

  if (!defaultWallet) {
    return {
      ok: false,
      error: 'Tidak ada dompet aktif. Tambahkan dompet dulu sebelum mengimpor.',
    };
  }

  const categoryMap = new Map(
    categories.map((c) => [c.name.toLowerCase(), { id: c.id, type: c.type }]),
  );
  const walletMap = new Map(wallets.map((w) => [w.name.toLowerCase(), w.id]));

  // Kategori cadangan per tipe: "Lainnya" kalau ada, kalau tidak yang pertama.
  const fallbackCategory = new Map<'income' | 'expense', string>();
  for (const category of categories) {
    if (!fallbackCategory.has(category.type)) {
      fallbackCategory.set(category.type, category.id);
    }
    if (category.name.toLowerCase() === 'lainnya') {
      fallbackCategory.set(category.type, category.id);
    }
  }

  // Hash transaksi yang sudah ada (hanya kalau perlu cek duplikat).
  const existingHashes = new Set<string>();
  if (skipDuplicates && rows.length > 0) {
    const timestamps = rows.map((r) => fromDateString(r.occurredOn).getTime());
    const existing = await db.transaction.findMany({
      where: {
        userId,
        deletedAt: null,
        occurredOn: {
          gte: new Date(Math.min(...timestamps)),
          lte: new Date(Math.max(...timestamps)),
        },
      },
      select: { occurredOn: true, type: true, walletId: true, description: true, amount: true },
    });
    for (const t of existing) {
      existingHashes.add(
        transactionHash(t.occurredOn, t.type, t.walletId, t.description, Number(t.amount)),
      );
    }
  }

  const prepared: PreparedRow[] = [];
  let skipped = 0;
  let noCategory = 0;

  for (const row of rows) {
    const occurredOn = fromDateString(row.occurredOn);
    const walletId = row.walletName
      ? (walletMap.get(row.walletName.toLowerCase()) ?? defaultWallet.id)
      : defaultWallet.id;
    const hash = transactionHash(occurredOn, row.type, walletId, row.description, row.amount);
    if (existingHashes.has(hash)) {
      skipped++;
      continue;
    }

    let categoryId: string | null = null;
    let transferWalletId: string | null = null;

    if (row.type === 'transfer') {
      transferWalletId = row.transferWalletName
        ? (walletMap.get(row.transferWalletName.toLowerCase()) ?? null)
        : null;
      if (!transferWalletId || transferWalletId === walletId) {
        skipped++;
        continue;
      }
    } else {
      const match = row.categoryName
        ? categoryMap.get(row.categoryName.toLowerCase())
        : undefined;
      if (match && match.type === row.type) {
        categoryId = match.id;
      } else {
        categoryId = fallbackCategory.get(row.type) ?? null;
        noCategory++;
        if (!categoryId) {
          skipped++;
          continue;
        }
      }
    }

    prepared.push({
      userId,
      walletId,
      categoryId,
      transferWalletId,
      type: row.type,
      amount: BigInt(row.amount),
      occurredOn,
      description: row.description,
      note: row.note ?? null,
    });

    existingHashes.add(hash);
  }

  // Insert per batch agar tidak menabrak batas parameter Postgres.
  const BATCH = 500;
  for (let i = 0; i < prepared.length; i += BATCH) {
    await db.transaction.createMany({ data: prepared.slice(i, i + BATCH) });
  }

  return { ok: true, imported: prepared.length, skipped, noCategory };
}

/**
 * Kunci duplikat: tanggal tersimpan + tipe + dompet + deskripsi + nominal.
 * Tanggal diformat dari Date UTC agar sama dengan nilai kolom DATE.
 */
function transactionHash(
  date: Date,
  type: string,
  walletId: string,
  description: string,
  amount: number,
): string {
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}|${type}|${walletId}|${description}|${amount}`;
}
