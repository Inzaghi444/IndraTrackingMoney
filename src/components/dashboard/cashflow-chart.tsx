'use client';

import { useState } from 'react';
import {
  Area,
  AreaChart,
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

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium">Arus kas</p>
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
          icon={<BarChart3 className="size-5" strokeWidth={1.75} />}
          title="Belum ada data"
          description="Grafik muncul setelah kamu mencatat transaksi pertama."
          className="border-0 py-10"
        />
      ) : (
        <div className="h-60 w-full sm:h-64">
          <ResponsiveContainer width="100%" height="100%">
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
                    <div className="rounded-md border border-border bg-popover px-3 py-2">
                      <p className="mb-1 text-xs font-medium">{label}</p>
                      {payload.map((p) => (
                        <p key={p.dataKey as string} className="flex items-baseline gap-2 text-xs">
                          <span className="text-muted-foreground">
                            {p.dataKey === 'income' ? 'Masuk' : 'Keluar'}
                          </span>
                          <span className="tabular ml-auto font-medium">
                            {formatRupiah(Number(p.value))}
                          </span>
                        </p>
                      ))}
                    </div>
                  );
                }}
              />

              {view === 'both' && (
                <Area
                  type="monotone"
                  dataKey="income"
                  stroke="var(--chart-1)"
                  strokeWidth={1.75}
                  fill="var(--chart-1)"
                  fillOpacity={0.06}
                  dot={false}
                  activeDot={{ r: 3, strokeWidth: 0 }}
                />
              )}
              <Area
                type="monotone"
                dataKey="expense"
                stroke="var(--expense)"
                strokeWidth={1.5}
                fill="var(--expense)"
                fillOpacity={0.05}
                dot={false}
                activeDot={{ r: 3, strokeWidth: 0 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
