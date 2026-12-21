import 'server-only';
import { db } from '@/lib/db';
import type { RecurringFrequency, TransactionType } from '@/generated/prisma/client';

export type RecurringTransactionRow = {
  id: string;
  type: TransactionType;
  amount: bigint;
  description: string;
  note: string | null;
  frequency: RecurringFrequency;
  interval: number;
  dayOfMonth: number | null;
  dayOfWeek: number | null;
  startDate: Date;
  endDate: Date | null;
  nextOccurrence: Date;
  lastGenerated: Date | null;
  isActive: boolean;
  walletId: string;
  walletName: string;
  walletIcon: string;
  categoryId: string | null;
  categoryName: string | null;
  categoryIcon: string | null;
  transferWalletId: string | null;
  transferWalletName: string | null;
};

/**
 * Daftar semua recurring transactions milik user.
 */
export async function listRecurringTransactions(
  userId: string,
  options?: { includeInactive?: boolean },
): Promise<RecurringTransactionRow[]> {
  const rows = await db.recurringTransaction.findMany({
    where: {
      userId,
      ...(options?.includeInactive ? {} : { isActive: true }),
    },
    select: {
      id: true,
      type: true,
      amount: true,
      description: true,
      note: true,
      frequency: true,
      interval: true,
      dayOfMonth: true,
      dayOfWeek: true,
      startDate: true,
      endDate: true,
      nextOccurrence: true,
      lastGenerated: true,
      isActive: true,
      walletId: true,
      wallet: { select: { name: true, icon: true } },
      categoryId: true,
      category: { select: { name: true, icon: true } },
      transferWalletId: true,
      transferWallet: { select: { name: true } },
    },
    orderBy: [{ isActive: 'desc' }, { nextOccurrence: 'asc' }],
  });

  return rows.map((r) => ({
    id: r.id,
    type: r.type,
    amount: r.amount,
    description: r.description,
    note: r.note,
    frequency: r.frequency,
    interval: r.interval,
    dayOfMonth: r.dayOfMonth,
    dayOfWeek: r.dayOfWeek,
    startDate: r.startDate,
    endDate: r.endDate,
    nextOccurrence: r.nextOccurrence,
    lastGenerated: r.lastGenerated,
    isActive: r.isActive,
    walletId: r.walletId,
    walletName: r.wallet.name,
    walletIcon: r.wallet.icon,
    categoryId: r.categoryId,
    categoryName: r.category?.name ?? null,
    categoryIcon: r.category?.icon ?? null,
    transferWalletId: r.transferWalletId,
    transferWalletName: r.transferWallet?.name ?? null,
  }));
}

/**
 * Detail satu recurring transaction.
 */
export async function getRecurringTransaction(id: string, userId: string) {
  return db.recurringTransaction.findFirst({
    where: { id, userId },
    include: {
      wallet: { select: { name: true, icon: true } },
      category: { select: { name: true, icon: true, type: true } },
      transferWallet: { select: { name: true, icon: true } },
    },
  });
}

/**
 * Recurring transactions yang perlu di-generate hari ini.
 * nextOccurrence <= today DAN isActive = true.
 */
export async function getRecurringTransactionsDueToday(today: Date) {
  return db.recurringTransaction.findMany({
    where: {
      isActive: true,
      nextOccurrence: { lte: today },
      OR: [{ endDate: null }, { endDate: { gte: today } }],
    },
    include: {
      wallet: true,
      category: true,
      transferWallet: true,
    },
  });
}
