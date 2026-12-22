import { ChartPie } from 'lucide-react';
import type { CategorySlice } from '@/server/queries/dashboard';
import { formatRupiah, formatPercent } from '@/lib/money';
import { EmptyState } from '@/components/shared/empty-state';

/**
 * Komposisi pengeluaran sebagai daftar bertingkat, bukan donut pelangi.
 * Satu aksen; panjang bar menunjukkan porsi, nominal tetap terbaca.
 */
export function CategoryBreakdown({ slices }: { slices: CategorySlice[] }) {
  const total = slices.reduce((s, x) => s + x.total, 0);
  const max = Math.max(...slices.map((s) => s.total), 0);

  if (total === 0) {
    return (
      <EmptyState
        icon={<ChartPie className="size-5" strokeWidth={1.75} />}
        title="Belum ada pengeluaran"
        description="Komposisi kategori muncul setelah kamu mencatat pengeluaran."
        className="border-0 py-8"
      />
    );
  }

  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 border-b border-border pb-2.5">
        <span className="text-[11px] text-muted-foreground">Total</span>
        <span className="tabular text-sm font-semibold">{formatRupiah(total)}</span>
      </div>

      <ul className="mt-3 space-y-3">
        {slices.map((s) => (
          <li key={s.id}>
            <div className="flex items-baseline justify-between gap-2">
              <span className="min-w-0 truncate text-xs">{s.name}</span>
              <span className="tabular shrink-0 text-xs text-muted-foreground">
                {formatRupiah(s.total)}
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${max > 0 ? Math.max((s.total / max) * 100, 2) : 0}%` }}
                />
              </div>
              <span className="tabular w-8 shrink-0 text-right text-[11px] text-muted-foreground">
                {formatPercent(s.percent)}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
