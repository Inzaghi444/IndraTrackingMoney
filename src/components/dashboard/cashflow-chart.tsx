'use client';

import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatCompactRupiah, formatRupiah } from '@/lib/money';
import { formatShortDate } from '@/lib/dates';
import { EmptyState } from '@/components/shared/empty-state';
import { BarChart3 } from 'lucide-react';

export type CashflowPoint = {
  key: string;
  income: number;
  expense: number;
};

const TICK = {
  fontSize: 11,
  fill: 'var(--muted-foreground)',
  fontFamily: 'var(--font-plex-mono)',
};

export function CashflowChart({ data }: { data: CashflowPoint[] }) {
  const [view, setView] = useState<'expense' | 'both'>('both');

  const hasData = data.some((d) => d.income > 0 || d.expense > 0);

  const chartData = data.map((d) => ({
    ...d,
    label:
      d.key.length === 7
        ? new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(
            new Date(`${d.key}-01T00:00:00`),
          )
        : formatShortDate(new Date(`${d.key}T00:00:00`)),
  }));

  // puncak pengeluaran → callout nilai puncak (DESIGN.md)
  const peak = chartData.reduce<(CashflowPoint & { label: string }) | null>(
    (best, d) => (!best || d.expense > best.expense ? d : best),
    null,
  );

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold sm:text-[15px]">Arus kas</p>
          <p className="text-xs text-muted-foreground">
            {view === 'both' ? 'Pemasukan dan pengeluaran' : 'Pengeluaran'}
          </p>
        </div>
        <Tabs value={view} onValueChange={(v) => setView(v as 'expense' | 'both')}>
          <TabsList className="self-start">
            <TabsTrigger value="both">Keduanya</TabsTrigger>
            <TabsTrigger value="expense">Pengeluaran</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {!hasData ? (
        <EmptyState
          illustrationKind="chart"
          title="Belum ada data"
          description="Grafik muncul setelah kamu mencatat transaksi pertama."
          className="border-0 py-10"
        />
      ) : (
        <>
          {peak && peak.expense > 0 && (
            <div className="mb-3 flex items-center gap-3 rounded-lg border border-border bg-secondary p-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                <BarChart3 className="size-4" strokeWidth={2} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-muted-foreground">
                  Nilai puncak · {peak.label}
                </p>
                <p className="tabular text-base font-semibold">
                  {formatRupiah(peak.expense)}
                </p>
              </div>
            </div>
          )}

          <div className="h-60 w-full sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              {view === 'both' ? (
                <BarChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="2 4" stroke="var(--border)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tick={TICK}
                    minTickGap={16}
                    dy={4}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={TICK}
                    tickFormatter={(v: number) => formatCompactRupiah(v)}
                    width={56}
                  />
                  <Tooltip
                    cursor={{ fill: 'var(--secondary)', opacity: 0.5 }}
                    content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null;
                      return (
                        <div className="rounded-lg border border-border bg-popover px-3 py-2">
                          <p className="mb-1 text-xs font-semibold">{label}</p>
                          {payload.map((p) => (
                            <p
                              key={p.dataKey as string}
                              className="flex items-baseline gap-2 text-xs"
                            >
                              <span className="text-muted-foreground">
                                {p.dataKey === 'income' ? 'Masuk' : 'Keluar'}
                              </span>
                              <span className="tabular ml-auto font-semibold">
                                {formatRupiah(Number(p.value))}
                              </span>
                            </p>
                          ))}
                        </div>
                      );
                    }}
                  />
                  <Bar
                    dataKey="income"
                    fill="var(--chart-2)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={18}
                    animationDuration={420}
                    animationEasing="ease-out"
                  />
                  <Bar
                    dataKey="expense"
                    fill="var(--chart-1)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={18}
                    animationDuration={420}
                    animationEasing="ease-out"
                  />
                </BarChart>
              ) : (
                <AreaChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="2 4" stroke="var(--border)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tick={TICK}
                    minTickGap={16}
                    dy={4}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={TICK}
                    tickFormatter={(v: number) => formatCompactRupiah(v)}
                    width={56}
                  />
                  <Tooltip
                    cursor={{ stroke: 'var(--muted-foreground)', strokeDasharray: '2 4' }}
                    content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null;
                      return (
                        <div className="rounded-lg border border-border bg-popover px-3 py-2">
                          <p className="mb-1 text-xs font-semibold">{label}</p>
                          {payload.map((p) => (
                            <p
                              key={p.dataKey as string}
                              className="flex items-baseline gap-2 text-xs"
                            >
                              <span className="text-muted-foreground">Keluar</span>
                              <span className="tabular ml-auto font-semibold">
                                {formatRupiah(Number(p.value))}
                              </span>
                            </p>
                          ))}
                        </div>
                      );
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="expense"
                    stroke="var(--chart-1)"
                    strokeWidth={1.75}
                    fill="var(--chart-1)"
                    fillOpacity={0.08}
                    dot={false}
                    activeDot={{ r: 3, strokeWidth: 0 }}
                    animationDuration={420}
                    animationEasing="ease-out"
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}
