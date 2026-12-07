import 'server-only';

import { Prisma } from '@/generated/prisma/client';
import { db } from '@/lib/db';
import { getPeriodRange, daysInPeriod, daysElapsedInPeriod, toDateString, type Period } from '@/lib/dates';

export type BudgetStatus = {
  id: string;
  categoryId: string | null;
  categoryName: string;
  categoryColor: string;
  period: Period;
  amount: number;
  spent: number;
  remaining: number;
  percent: number;
  state: 'safe' | 'warning' | 'over';
  alertThreshold: number;
  projectedTotal: number;
  daysLeft: number;
  periodStart: string;
  periodEnd: string;
};

/**
 * Status semua budget aktif.
 *
 * Evaluasi dilakukan saat dibaca (bukan disimpan) supaya selalu akurat
 * tanpa perlu job sinkronisasi. Satu query untuk semua budget.
 */
export async function getBudgetStatuses(userId: string): Promise<BudgetStatus[]> {
  const budgets = await db.budget.findMany({
    where: { userId, isActive: true },
    include: {
      category: { select: { id: true, name: true, color: true } },
    },
    orderBy: [{ categoryId: 'asc' }, { period: 'asc' }],
  });

  if (budgets.length === 0) return [];

  // Satu query untuk semua budget (bukan N+1): rentang tiap budget dikirim
  // sebagai tabel VALUES lalu di-LEFT JOIN ke transaksi.
  const ranges = budgets.map((budget) => {
    const { start, end } = getPeriodRange(budget.period as Period);
    return Prisma.sql`(
      ${budget.id}::uuid,
      ${toDateString(start)}::date,
      ${toDateString(end)}::date,
      ${budget.categoryId}::text
    )`;
  });

  const spentRows = await db.$queryRaw<{ id: string; spent: bigint | null }[]>`
    SELECT v.id, COALESCE(SUM(t.amount), 0) AS spent
    FROM (VALUES ${Prisma.join(ranges)}) AS v(id, start_date, end_date, category_id)
    LEFT JOIN transactions t
      ON t.user_id = ${userId}
     AND t.type = 'expense'
     AND t.deleted_at IS NULL
     AND t.occurred_on BETWEEN v.start_date AND v.end_date
     AND (v.category_id IS NULL OR t.category_id::text = v.category_id)
    GROUP BY v.id
  `;

  const spentById = new Map(
    spentRows.map((row) => [row.id, Number(row.spent ?? 0)]),
  );

  return budgets.map((budget) => {
    const spent = spentById.get(budget.id) ?? 0;
    const amount = Number(budget.amount);
    const percent = amount > 0 ? (spent / amount) * 100 : 0;

    const { start, end } = getPeriodRange(budget.period as Period);
    const totalDays = daysInPeriod(budget.period as Period);
    const elapsed = Math.max(daysElapsedInPeriod(budget.period as Period), 1);
    const projectedTotal = (spent / elapsed) * totalDays;

    return {
      id: budget.id,
      categoryId: budget.categoryId,
      categoryName: budget.category?.name ?? 'Total pengeluaran',
      categoryColor: budget.category?.color ?? '#0F766E',
      period: budget.period as Period,
      amount,
      spent,
      remaining: amount - spent,
      percent,
      state:
        percent >= 100 ? 'over' : percent >= budget.alertThreshold ? 'warning' : 'safe',
      alertThreshold: budget.alertThreshold,
      projectedTotal: Math.round(projectedTotal),
      daysLeft: Math.max(totalDays - elapsed, 0),
      periodStart: start.toISOString(),
      periodEnd: end.toISOString(),
    } satisfies BudgetStatus;
  });
}

/** Ringkas: budget paling kritis untuk widget dashboard */
export async function getCriticalBudgets(userId: string, limit = 3) {
  const all = await getBudgetStatuses(userId);
  return all.sort((a, b) => b.percent - a.percent).slice(0, limit);
}

/** Budget mentah untuk form edit */
export async function listBudgets(userId: string) {
  const budgets = await db.budget.findMany({
    where: { userId, isActive: true },
    include: { category: { select: { id: true, name: true, color: true } } },
    orderBy: { createdAt: 'asc' },
  });

  return budgets.map((b) => ({
    id: b.id,
    categoryId: b.categoryId,
    categoryName: b.category?.name ?? 'Total pengeluaran',
    categoryColor: b.category?.color ?? '#0F766E',
    period: b.period as Period,
    amount: Number(b.amount),
    alertThreshold: b.alertThreshold,
  }));
}
