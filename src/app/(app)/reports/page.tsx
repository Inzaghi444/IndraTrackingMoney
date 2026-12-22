import { Suspense } from 'react';

import { requireUser } from '@/lib/session';
import { getReport } from '@/server/queries/reports';
import {
  getPeriodRange,
  getPreviousPeriodRange,
  formatPeriodLabel,
  addMonths,
  startOfMonth,
  type Period,
} from '@/lib/dates';
import { formatPercent, formatRupiah } from '@/lib/money';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ComparisonChart } from '@/components/reports/comparison-chart';
import { TopCategories } from '@/components/reports/top-categories';
import { PeriodTabs } from '@/components/reports/period-tabs';

export const metadata = { title: 'Laporan' };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function ReportsPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const params = await searchParams;

  const period = (
    ['daily', 'weekly', 'monthly'].includes(String(params.period))
      ? params.period
      : 'monthly'
  ) as Period;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold sm:text-xl">Laporan</h1>
        <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
          Pemasukan dan pengeluaran per periode
        </p>
      </div>

      <Suspense fallback={<Skeleton className="h-9 w-64" />}>
        <PeriodTabs />
      </Suspense>

      <Suspense key={period} fallback={<ReportSkeleton />}>
        <ReportContent userId={user.id} period={period} />
      </Suspense>
    </div>
  );
}

async function ReportContent({ userId, period }: { userId: string; period: Period }) {
  const range = getPeriodRange(period);
  const prevRange = getPreviousPeriodRange(period);

  // Grafik: untuk bulanan tampilkan 6 bulan terakhir agar tren terlihat.
  // KPI & kategori tetap dihitung HANYA untuk periode aktif — kalau tidak,
  // angka "Total pengeluaran" akan mencampur 6 bulan dan menyesatkan.
  const trunc = period === 'monthly' ? 'month' : 'day';
  const chartStart =
    period === 'monthly' ? startOfMonth(addMonths(range.start, -5)) : range.start;

  const [report, summary] = await Promise.all([
    // data grafik (rentang panjang)
    getReport(userId, chartStart, range.end, trunc, prevRange.start, prevRange.end),
    // data KPI (rentang periode aktif saja)
    getReport(userId, range.start, range.end, trunc, prevRange.start, prevRange.end),
  ]);

  const incomeDelta = delta(summary.totalIncome, summary.prevTotalIncome);
  const expenseDelta = delta(summary.totalExpense, summary.prevTotalExpense);

  const buckets = report.buckets.map((b) => ({
    label:
      trunc === 'month'
        ? new Date(`${b.key}-01T00:00:00`).toLocaleDateString('id-ID', {
            month: 'short',
            year: '2-digit',
          })
        : new Date(`${b.key}T00:00:00`).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
          }),
    income: b.income,
    expense: b.expense,
  }));

  return (
    <>
      <p className="tabular -mt-1 text-xs text-muted-foreground">{formatPeriodLabel(period)}</p>

      {/* Ringkasan */}
      <Card className="grid grid-cols-1 gap-px overflow-hidden bg-border sm:grid-cols-3">
        <SummaryCard
          label="Pemasukan"
          value={summary.totalIncome}
          delta={incomeDelta}
          tone="income"
        />
        <SummaryCard
          label="Pengeluaran"
          value={summary.totalExpense}
          delta={expenseDelta}
          tone="expense"
          invertDelta
        />
        <SummaryCard label="Selisih" value={summary.net} tone="neutral" />
      </Card>

      {/* Insight otomatis — satu kalimat, tanpa seruan */}
      {summary.prevTotalExpense > 0 && expenseDelta !== null && (
        <p className="border-l-2 border-border pl-3 text-xs leading-relaxed text-muted-foreground">
          {expenseDelta > 0 ? (
            <>
              Pengeluaran naik{' '}
              <span className="tabular font-medium text-foreground">
                {formatPercent(expenseDelta)}
              </span>{' '}
              ({formatRupiah(summary.totalExpense - summary.prevTotalExpense)}) dibanding periode
              sebelumnya
              {summary.topCategories[0] && (
                <>
                  , terbesar di <span className="font-medium text-foreground">
                    {summary.topCategories[0].name}
                  </span>
                </>
              )}
            </>
          ) : expenseDelta < 0 ? (
            <>
              Pengeluaran turun{' '}
              <span className="tabular font-medium text-foreground">
                {formatPercent(Math.abs(expenseDelta))}
              </span>{' '}
              ({formatRupiah(summary.prevTotalExpense - summary.totalExpense)}) dibanding periode
              sebelumnya
            </>
          ) : (
            <>Pengeluaran sama dengan periode sebelumnya</>
          )}
        </p>
      )}

      {/* Grafik perbandingan */}
      <Card>
        <CardHeader>
          <CardTitle>Perbandingan pemasukan dan pengeluaran</CardTitle>
          <CardDescription>
            {period === 'monthly' ? '6 bulan terakhir' : formatPeriodLabel(period)}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {buckets.length === 0 ? (
            <p className="py-12 text-center text-xs text-muted-foreground">
              Belum ada transaksi pada periode ini
            </p>
          ) : (
            <ComparisonChart data={buckets} />
          )}
        </CardContent>
      </Card>

      {/* Kategori terbesar */}
      <Card>
        <CardHeader>
          <CardTitle>Kategori pengeluaran terbesar</CardTitle>
          <CardDescription>{formatPeriodLabel(period)}</CardDescription>
        </CardHeader>
        <CardContent>
          <TopCategories slices={summary.topCategories} />
        </CardContent>
      </Card>
    </>
  );
}

function SummaryCard({
  label,
  value,
  delta,
  tone,
  invertDelta,
}: {
  label: string;
  value: number;
  delta?: number | null;
  tone: 'income' | 'expense' | 'neutral';
  invertDelta?: boolean;
}) {
  const positive = delta !== null && delta !== undefined ? delta > 0 : null;
  const good = positive === null ? null : invertDelta ? !positive : positive;

  return (
    <div className="bg-card px-4 py-3 sm:px-5 sm:py-3.5">
      <div className="flex items-baseline justify-between gap-3 sm:block">
        <p className="text-[11px] text-muted-foreground">{label}</p>
        <p
          className={`tabular text-[clamp(0.95rem,3.6vw,1.125rem)] font-medium sm:mt-1.5 sm:text-lg ${
            tone === 'income' ? 'text-income' : tone === 'expense' ? 'text-expense' : ''
          }`}
        >
          {formatRupiah(value)}
        </p>
      </div>
      {delta !== undefined && delta !== null && (
        <p
          className={`mt-1 text-right text-[11px] sm:text-left ${
            good === null ? 'text-muted-foreground' : good ? 'text-income' : 'text-expense'
          }`}
        >
          <span className="tabular">
            {delta > 0 ? '+' : delta < 0 ? '−' : ''}
            {formatPercent(Math.abs(delta), 1)}
          </span>{' '}
          <span className="text-muted-foreground">vs periode lalu</span>
        </p>
      )}
    </div>
  );
}

function delta(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return ((current - previous) / previous) * 100;
}

function ReportSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-card px-4 py-3.5 sm:px-5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-2 h-5 w-32" />
          </div>
        ))}
      </div>
      <Card className="p-5">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="mt-4 h-64 w-full rounded-lg" />
      </Card>
    </div>
  );
}
