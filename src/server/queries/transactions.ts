import 'server-only';

import { db } from '@/lib/db';
import { toDateString } from '@/lib/dates';

export type TransactionListItem = {
  id: string;
  type: 'income' | 'expense' | 'transfer';
  amount: number;
  description: string;
  note: string | null;
  occurredOn: string;
  categoryId: string | null;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string;
  walletId: string;
  walletName: string;
  transferWalletName: string | null;
  tags: string[];
};

export type TransactionFilters = {
  search?: string;
  type?: 'income' | 'expense' | 'transfer';
  categoryId?: string;
  walletId?: string;
  startDate?: Date;
  endDate?: Date;
  minAmount?: number;
  maxAmount?: number;
  /** Nama tag (persis, tanpa peduli huruf besar/kecil). */
  tag?: string;
  page?: number;
  pageSize?: number;
};

/**
 * Susun klausa `where` yang sama untuk daftar, total, dan ekspor.
 * Pencarian memakai ILIKE pada deskripsi & catatan (cukup untuk skala personal),
 * ditambah batas nominal dari parser query cerdas.
 */
function buildWhere(userId: string, filters: TransactionFilters) {
  const amountRange =
    filters.minAmount !== undefined || filters.maxAmount !== undefined
      ? {
          amount: {
            ...(filters.minAmount !== undefined ? { gte: BigInt(filters.minAmount) } : {}),
            ...(filters.maxAmount !== undefined ? { lte: BigInt(filters.maxAmount) } : {}),
          },
        }
      : {};

  return {
    userId,
    deletedAt: null,
    ...(filters.type ? { type: filters.type } : {}),
    ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
    ...(filters.walletId ? { walletId: filters.walletId } : {}),
    ...(filters.tag
      ? {
          tags: {
            some: { tag: { name: { equals: filters.tag, mode: 'insensitive' as const } } },
          },
        }
      : {}),
    ...amountRange,
    ...(filters.startDate || filters.endDate
      ? {
          occurredOn: {
            ...(filters.startDate ? { gte: filters.startDate } : {}),
            ...(filters.endDate ? { lte: filters.endDate } : {}),
          },
        }
      : {}),
    ...(filters.search
      ? {
          OR: [
            { description: { contains: filters.search, mode: 'insensitive' as const } },
            { note: { contains: filters.search, mode: 'insensitive' as const } },
            { category: { name: { contains: filters.search, mode: 'insensitive' as const } } },
            { wallet: { name: { contains: filters.search, mode: 'insensitive' as const } } },
            {
              transferWallet: {
                name: { contains: filters.search, mode: 'insensitive' as const },
              },
            },
            {
              tags: {
                some: {
                  tag: { name: { contains: filters.search, mode: 'insensitive' as const } },
                },
              },
            },
          ],
        }
      : {}),
  };
}

/**
 * Daftar transaksi dengan filter + pagination.
 */
export async function listTransactions(
  userId: string,
  filters: TransactionFilters = {},
): Promise<{ items: TransactionListItem[]; total: number; page: number; pageSize: number }> {
  const page = Math.max(filters.page ?? 1, 1);
  const pageSize = filters.pageSize ?? 30;

  const where = buildWhere(userId, filters);

  const [rows, total] = await Promise.all([
    db.transaction.findMany({
      where,
      orderBy: [{ occurredOn: 'desc' }, { createdAt: 'desc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        category: { select: { id: true, name: true, color: true, icon: true } },
        wallet: { select: { id: true, name: true } },
        transferWallet: { select: { name: true } },
        tags: { select: { tag: { select: { name: true } } }, orderBy: { tag: { name: 'asc' } } },
      },
    }),
    db.transaction.count({ where }),
  ]);

  const items: TransactionListItem[] = rows.map((t) => ({
    id: t.id,
    type: t.type,
    amount: Number(t.amount),
    description: t.description,
    note: t.note,
    occurredOn: toDateString(t.occurredOn),
    categoryId: t.category?.id ?? null,
    categoryName: t.category?.name ?? 'Transfer',
    categoryColor: t.category?.color ?? '#64748B',
    categoryIcon: t.category?.icon ?? 'arrow-left-right',
    walletId: t.wallet.id,
    walletName: t.wallet.name,
    transferWalletName: t.transferWallet?.name ?? null,
    tags: t.tags.map((tt) => tt.tag.name),
  }));

  return { items, total, page, pageSize };
}

/** Satu transaksi untuk halaman edit */
export async function getTransaction(userId: string, id: string) {
  const t = await db.transaction.findFirst({
    where: { id, userId, deletedAt: null },
    include: {
      category: true,
      wallet: true,
      tags: { select: { tag: { select: { name: true } } }, orderBy: { tag: { name: 'asc' } } },
    },
  });

  if (!t) return null;

  return {
    id: t.id,
    type: t.type,
    amount: Number(t.amount),
    description: t.description,
    note: t.note,
    occurredOn: toDateString(t.occurredOn),
    categoryId: t.categoryId,
    walletId: t.walletId,
    transferWalletId: t.transferWalletId,
    tags: t.tags.map((tt) => tt.tag.name),
  };
}

/** Opsi filter: kategori yang benar-benar pernah dipakai + semua wallet */
export async function getFilterOptions(userId: string) {
  const [categories, wallets] = await Promise.all([
    db.category.findMany({
      where: {
        OR: [{ userId: null }, { userId }],
        isArchived: false,
      },
      select: { id: true, name: true, type: true, color: true, parentId: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    }),
    db.wallet.findMany({
      where: { userId, isArchived: false },
      select: { id: true, name: true, color: true, isDefault: true },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
    }),
  ]);

  return { categories, wallets };
}

/** Total nominal untuk hasil filter aktif (bukan hanya halaman ini) */
export async function getFilteredTotals(userId: string, filters: TransactionFilters) {
  const base = buildWhere(userId, filters);

  // Satu query untuk kedua tipe, bukan dua aggregate terpisah.
  const grouped = await db.transaction.groupBy({
    by: ['type'],
    where: base,
    _sum: { amount: true },
  });

  const sumOf = (type: 'income' | 'expense') =>
    Number(grouped.find((row) => row.type === type)?._sum.amount ?? 0);

  return { income: sumOf('income'), expense: sumOf('expense') };
}

export type TransactionExportRow = {
  occurredOn: string;
  type: 'income' | 'expense' | 'transfer';
  description: string;
  categoryName: string;
  walletName: string;
  transferWalletName: string;
  amount: number;
  note: string;
  tags: string;
};

/**
 * Semua transaksi yang cocok filter, tanpa pagination, untuk ekspor CSV.
 * Urut kronologis agar mudah dibaca seperti mutasi rekening.
 */
export async function listTransactionsForExport(
  userId: string,
  filters: TransactionFilters = {},
): Promise<TransactionExportRow[]> {
  const rows = await db.transaction.findMany({
    where: buildWhere(userId, filters),
    orderBy: [{ occurredOn: 'asc' }, { createdAt: 'asc' }],
    include: {
      category: { select: { name: true } },
      wallet: { select: { name: true } },
      transferWallet: { select: { name: true } },
      tags: { select: { tag: { select: { name: true } } }, orderBy: { tag: { name: 'asc' } } },
    },
  });

  return rows.map((t) => ({
    occurredOn: toDateString(t.occurredOn),
    type: t.type,
    description: t.description,
    categoryName: t.category?.name ?? '',
    walletName: t.wallet.name,
    transferWalletName: t.transferWallet?.name ?? '',
    amount: Number(t.amount),
    note: t.note ?? '',
    tags: t.tags.map((tt) => tt.tag.name).join(' '),
  }));
}

/** Bentuk ringkas untuk command palette. */
export type PaletteTransaction = {
  id: string;
  type: 'income' | 'expense' | 'transfer';
  amount: number;
  description: string;
  occurredOn: string;
  categoryName: string | null;
  walletName: string;
  tags: string[];
};

function toPaletteTransaction(t: {
  id: string;
  type: 'income' | 'expense' | 'transfer';
  amount: bigint;
  description: string;
  occurredOn: Date;
  category: { name: string } | null;
  wallet: { name: string };
  tags?: { tag: { name: string } }[];
}): PaletteTransaction {
  return {
    id: t.id,
    type: t.type,
    amount: Number(t.amount),
    description: t.description,
    occurredOn: toDateString(t.occurredOn),
    categoryName: t.category?.name ?? null,
    walletName: t.wallet.name,
    tags: (t.tags ?? []).map((tt) => tt.tag.name),
  };
}

const paletteInclude = {
  category: { select: { name: true } },
  wallet: { select: { name: true } },
  tags: { select: { tag: { select: { name: true } } }, orderBy: { tag: { name: 'asc' } } },
} as const;

/** Transaksi terbaru untuk tampilan awal command palette. */
export async function listRecentTransactionsForPalette(
  userId: string,
  limit = 6,
): Promise<PaletteTransaction[]> {
  const rows = await db.transaction.findMany({
    where: { userId, deletedAt: null },
    orderBy: [{ occurredOn: 'desc' }, { createdAt: 'desc' }],
    take: limit,
    include: paletteInclude,
  });

  return rows.map(toPaletteTransaction);
}

/**
 * Cari transaksi lintas waktu untuk command palette.
 * Menerima query cerdas (teks + nominal) yang sama dengan halaman transaksi.
 */
export async function searchTransactionsForPalette(
  userId: string,
  rawQuery: string,
  limit = 8,
): Promise<PaletteTransaction[]> {
  const { parseSearch } = await import('@/lib/search');
  const parsed = parseSearch(rawQuery);
  if (!parsed.text && parsed.minAmount === undefined && parsed.maxAmount === undefined) {
    return [];
  }

  const rows = await db.transaction.findMany({
    where: buildWhere(userId, {
      search: parsed.text,
      minAmount: parsed.minAmount,
      maxAmount: parsed.maxAmount,
    }),
    orderBy: [{ occurredOn: 'desc' }, { createdAt: 'desc' }],
    take: limit,
    include: paletteInclude,
  });

  return rows.map(toPaletteTransaction);
}
