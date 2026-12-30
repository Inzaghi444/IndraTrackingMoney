'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCompactRupiah, formatRupiah } from '@/lib/money';

export type ComparisonPoint = { label: string; income: number; expense: number };

const TICK = {
  fontSize: 11,
  fill: 'var(--muted-foreground)',
  fontFamily: 'var(--font-plex-mono)',
};

export function ComparisonChart({ data }: { data: ComparisonPoint[] }) {
  return (
    <div>
      {/* Keterangan manual: dua titik, urutan sesuai batang */}
      <div className="mb-3 flex items-center gap-4 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-chart-2" aria-hidden />
          Pemasukan
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-chart-1" aria-hidden />
          Pengeluaran
        </span>
      </div>

      <div className="h-60 w-full sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
            barGap={3}
            barCategoryGap="28%"
          >
            <CartesianGrid strokeDasharray="2 4" stroke="var(--border)" vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={TICK}
              minTickGap={8}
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
              cursor={{ fill: 'var(--muted)', opacity: 0.5 }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                return (
                  <div className="rounded-lg border border-border bg-popover px-3 py-2">
                    <p className="mb-1 text-xs font-semibold">{label}</p>
                    {payload.map((p) => (
                      <p key={p.dataKey as string} className="flex items-baseline gap-2 text-xs">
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
              maxBarSize={26}
              animationDuration={420}
              animationEasing="ease-out"
            />
            <Bar
              dataKey="expense"
              fill="var(--chart-1)"
              radius={[4, 4, 0, 0]}
              maxBarSize={26}
              animationDuration={420}
              animationEasing="ease-out"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
