import { Suspense } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';

import { requireUser } from '@/lib/session';
import {
  getDashboardSummary,
  getCashflowSeries,
  getCategoryBreakdown,
  getRecentTransactions,
} from '@/server/queries/dashboard';
import { getCriticalBudgets } from '@/server/queries/budgets';
import { getPeriodRange, getLastNMonthsRange, formatPeriodLabel, buildDateSeries } from '@/lib/dates';
import { formatPercent } from '@/lib/money';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { KpiCard } from '@/components/dashboard/kpi-card';
import { DeltaBadge } from '@/components/shared/delta-badge';
import { CashflowChart } from '@/components/dashboard/cashflow-chart';
import { CategoryBreakdown } from '@/components/dashboard/category-breakdown';
import { BudgetMiniList } from '@/components/dashboard/budget-mini-list';
import { RecentTransactions } from '@/components/dashboard/recent-transactions';
import { DashboardSkeleton } from '@/components/dashboard/dashboard-skeleton';

export const metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  const user = await requireUser();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-medium">Dashboard</h1>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            Buku kas {formatPeriodLabel('monthly')}
          </p>
        </div>
        <Button asChild size="sm" className="hidden sm:inline-flex">
          <Link href="/transactions?new=1">
            <Plus className="size-4" strokeWidth={1.75} />
            Catat
          </Link>
        </Button>
      </div>

      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent userId={user.id} />
      </Suspense>
    </div>
  );
}

async function DashboardContent({ userId }: { userId: string }) {
  const monthRange = getPeriodRange('monthly');
  const cashflowRange = getLastNMonthsRange(6);

  // Semua query dijalankan paralel — tidak ada waterfall.
  const [summary, cashflow, categories, recent, budgets] = await Promise.all([
    getDashboardSummary(userId, 'monthly'),
    getCashflowSeries(userId, cashflowRange.start, cashflowRange.end, 'month'),
    getCategoryBreakdown(userId, monthRange.start, monthRange.end, 'expense', 5),
    getRecentTransactions(userId, 5),
    getCriticalBudgets(userId, 3),
  ]);

  // isi bulan yang kosong supaya grafik tidak bolong
  const series = buildDateSeries(cashflowRange.start, cashflowRange.end, 'month').map((b) => {
    const found = cashflow.find((c) => c.key === b.key);
    return { key: b.key, income: found?.income ?? 0, expense: found?.expense ?? 0 };
  });

  const savingRate =
    summary.totalIncome > 0
      ? ((summary.totalIncome - summary.totalExpense) / summary.totalIncome) * 100
      : null;

  return (
    <>
      {/* Satu blok ringkasan bergaris, seperti kepala buku kas */}
      <Card className="grid grid-cols-2 gap-px overflow-hidden bg-border lg:grid-cols-4">
        <KpiCard
          label="Sisa saldo"
          value={summary.balance}
          emphasis
          footer={<span className="text-[11px] text-muted-foreground">dari semua dompet</span>}
        />
        <KpiCard
          label="Pemasukan bulan ini"
          value={summary.totalIncome}
          tone="income"
          footer={<DeltaBadge value={summary.incomeDelta} />}
        />
        <KpiCard
          label="Pengeluaran bulan ini"
          value={summary.totalExpense}
          tone="expense"
          footer={<DeltaBadge value={summary.expenseDelta} invert />}
        />
        <KpiCard
          label="Sisa bulan ini"
          value={Math.max(summary.totalIncome - summary.totalExpense, 0)}
          footer={
            <span className="text-[11px] text-muted-foreground">
              {savingRate === null
                ? 'belum ada pemasukan'
                : `${formatPercent(savingRate)} dari pemasukan`}
            </span>
          }
        />
      </Card>

      {/* Grafik + daftar kategori */}
      <div className="grid min-w-0 gap-3 lg:grid-cols-3">
        <Card className="min-w-0 overflow-hidden lg:col-span-2">
          <CardContent className="min-w-0 pt-5">
            <CashflowChart data={series} />
          </CardContent>
        </Card>

        <Card className="min-w-0 overflow-hidden">
          <CardHeader>
            <CardTitle>Pengeluaran per kategori</CardTitle>
          </CardHeader>
          <CardContent className="min-w-0">
            <CategoryBreakdown slices={categories} />
          </CardContent>
        </Card>
      </div>

      {/* Anggaran + transaksi terbaru */}
      <div className="grid min-w-0 items-start gap-3 lg:grid-cols-2">
        <Card className="min-w-0 overflow-hidden">
          <CardHeader>
            <CardTitle>Anggaran bulan ini</CardTitle>
          </CardHeader>
          <CardContent className="min-w-0">
            <BudgetMiniList budgets={budgets} />
          </CardContent>
        </Card>

        <Card className="min-w-0 overflow-hidden">
          <CardHeader>
            <CardTitle>Transaksi terbaru</CardTitle>
          </CardHeader>
          <CardContent className="min-w-0">
            <RecentTransactions items={recent} />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
