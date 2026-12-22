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
import { getDashboardLayout } from '@/server/queries/dashboard-layout';
import { getCriticalBudgets } from '@/server/queries/budgets';
import { getPeriodRange, getLastNMonthsRange, formatPeriodLabel, buildDateSeries } from '@/lib/dates';
import { formatPercent } from '@/lib/money';
import type { DashboardWidgetId } from '@/lib/dashboard-layout';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { KpiCard } from '@/components/dashboard/kpi-card';
import { BalanceHero } from '@/components/dashboard/balance-hero';
import { QuickActions } from '@/components/dashboard/quick-actions';
import { DeltaBadge } from '@/components/shared/delta-badge';
import { CashflowChart } from '@/components/dashboard/cashflow-chart';
import { CategoryBreakdown } from '@/components/dashboard/category-breakdown';
import { BudgetMiniList } from '@/components/dashboard/budget-mini-list';
import { RecentTransactions } from '@/components/dashboard/recent-transactions';
import { DashboardSkeleton } from '@/components/dashboard/dashboard-skeleton';
import { CustomizeDashboardDialog } from '@/components/dashboard/customize-dashboard-dialog';

export const metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  const user = await requireUser();
  const layout = await getDashboardLayout(user.id);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold sm:text-xl">Dashboard</h1>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            Buku kas {formatPeriodLabel('monthly')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <CustomizeDashboardDialog layout={layout} />
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/transactions?new=1">
              <Plus className="size-4" strokeWidth={1.75} />
              Catat
            </Link>
          </Button>
        </div>
      </div>

      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent userId={user.id} layout={layout} />
      </Suspense>
    </div>
  );
}

async function DashboardContent({
  userId,
  layout,
}: {
  userId: string;
  layout: DashboardWidgetId[];
}) {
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

  /**
   * Kartu dirender dalam urutan yang dipilih pengguna.
   * Kartu "ringkasan" dan "grafik arus kas" memakai lebar penuh;
   * kartu lain menempati setengah lebar di layar besar dan bisa berdampingan.
   */
  const WIDE = new Set<DashboardWidgetId>(['summary', 'cashflow']);

  const renderWidget = (id: DashboardWidgetId) => {
    switch (id) {
      case 'summary':
        return (
          <Card key={id} className="grid grid-cols-2 gap-px overflow-hidden bg-border lg:grid-cols-4">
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
        );

      case 'cashflow':
        return (
          <Card key={id} className="min-w-0 overflow-hidden">
            <CardContent className="min-w-0 pt-5">
              <CashflowChart data={series} />
            </CardContent>
          </Card>
        );

      case 'categories':
        return (
          <Card key={id} className="min-w-0 overflow-hidden">
            <CardHeader>
              <CardTitle>Pengeluaran per kategori</CardTitle>
            </CardHeader>
            <CardContent className="min-w-0">
              <CategoryBreakdown slices={categories} />
            </CardContent>
          </Card>
        );

      case 'budgets':
        return (
          <Card key={id} className="min-w-0 overflow-hidden">
            <CardHeader>
              <CardTitle>Anggaran bulan ini</CardTitle>
            </CardHeader>
            <CardContent className="min-w-0">
              <BudgetMiniList budgets={budgets} />
            </CardContent>
          </Card>
        );

      case 'recent':
        return (
          <Card key={id} className="min-w-0 overflow-hidden">
            <CardHeader>
              <CardTitle>Transaksi terbaru</CardTitle>
            </CardHeader>
            <CardContent className="min-w-0">
              <RecentTransactions items={recent} />
            </CardContent>
          </Card>
        );
    }
  };

  /**
   * Kelompokkan kartu berdampingan: kartu lebar berdiri sendiri,
   * kartu setengah lebar berpasangan di satu baris grid 2 kolom.
   */
  const rows: DashboardWidgetId[][] = [];
  let pair: DashboardWidgetId[] = [];
  for (const id of layout) {
    if (WIDE.has(id)) {
      if (pair.length) {
        rows.push(pair);
        pair = [];
      }
      rows.push([id]);
    } else {
      pair.push(id);
      if (pair.length === 2) {
        rows.push(pair);
        pair = [];
      }
    }
  }
  if (pair.length) rows.push(pair);

  return (
    <>
      {/* Hero saldo + aksi cepat selalu tampil di puncak dashboard */}
      <BalanceHero
        balance={summary.balance}
        delta={summary.incomeDelta}
        periodLabel={formatPeriodLabel('monthly')}
      />
      <QuickActions />

      {rows.map((row) => {
        if (row.length === 1 && WIDE.has(row[0])) {
          return renderWidget(row[0]);
        }
        return (
          <div
            key={row.join('-')}
            className={
              row.length === 1
                ? 'grid min-w-0 items-start gap-3'
                : 'grid min-w-0 items-start gap-3 lg:grid-cols-2'
            }
          >
            {row.map((id) => renderWidget(id))}
          </div>
        );
      })}

      {/* Semua kartu disembunyikan */}
      {layout.length === 0 && (
        <Card className="p-8 text-center">
          <p className="text-sm">Semua kartu dashboard sedang disembunyikan.</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Klik Atur di kanan atas untuk menampilkan kembali.
          </p>
        </Card>
      )}
    </>
  );
}
