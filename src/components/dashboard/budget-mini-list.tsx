import Link from 'next/link';
import type { BudgetStatus } from '@/server/queries/budgets';
import { formatRupiah, formatPercent } from '@/lib/money';
import { GrowProgress } from '@/components/ui/grow-progress';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const stateStyles = {
  safe: { bar: 'bg-primary', text: 'text-muted-foreground' },
  warning: { bar: 'bg-warning', text: 'text-warning' },
  over: { bar: 'bg-destructive', text: 'text-destructive' },
} as const;

export function BudgetMiniList({ budgets }: { budgets: BudgetStatus[] }) {
  if (budgets.length === 0) {
    return (
      <EmptyState
        illustrationKind="budget"
        title="Belum ada anggaran"
        description="Tetapkan batas pengeluaran bulanan agar kamu dapat peringatan sebelum jebol."
        action={
          <Button asChild size="sm" variant="outline">
            <Link href="/budgets">Atur anggaran</Link>
          </Button>
        }
        className="border-0 py-8"
      />
    );
  }

  return (
    <div className="space-y-4">
      {budgets.map((b, idx) => {
        const style = stateStyles[b.state];
        return (
          <div key={b.id}>
            <div className="mb-1.5 flex items-baseline justify-between gap-2">
              <span className="truncate text-xs">{b.categoryName}</span>
              <span className={cn('tabular text-[11px]', style.text)}>
                {formatPercent(b.percent)}
              </span>
            </div>

            <GrowProgress
              value={b.percent}
              indicatorClassName={style.bar}
              delay={idx * 60}
            />

            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <span className="tabular text-[11px] text-muted-foreground">
                {formatRupiah(b.spent)} / {formatRupiah(b.amount)}
              </span>
              <span className={cn('tabular text-[11px]', style.text)}>
                {b.state === 'over'
                  ? `lewat ${formatRupiah(Math.abs(b.remaining))}`
                  : `sisa ${formatRupiah(b.remaining)}`}
              </span>
            </div>
          </div>
        );
      })}

      <Link
        href="/budgets"
        className="inline-block text-xs text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
      >
        Kelola anggaran
      </Link>
    </div>
  );
}
