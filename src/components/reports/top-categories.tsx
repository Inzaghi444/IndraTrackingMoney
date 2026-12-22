import type { CategorySlice } from '@/server/queries/dashboard';
import { formatRupiah, formatPercent } from '@/lib/money';
import { EmptyState } from '@/components/shared/empty-state';
import { ChartPie } from 'lucide-react';

export function TopCategories({ slices }: { slices: CategorySlice[] }) {
  if (slices.length === 0) {
    return (
      <EmptyState
        icon={<ChartPie className="size-5" strokeWidth={1.75} />}
        title="Belum ada pengeluaran"
        description="Tidak ada data kategori untuk periode ini."
        className="border-0 py-8"
      />
    );
  }

  const max = Math.max(...slices.map((s) => s.total));

  return (
    <ul className="space-y-3">
      {slices.map((s) => (
        <li key={s.id}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 flex-1 truncate text-xs">{s.name}</span>
            <span className="tabular shrink-0 text-right text-xs">{formatRupiah(s.total)}</span>
            <span className="tabular w-9 shrink-0 text-right text-[11px] text-muted-foreground">
              {formatPercent(s.percent)}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${max > 0 ? Math.max((s.total / max) * 100, 2) : 0}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
