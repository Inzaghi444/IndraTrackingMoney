import { cn } from '@/lib/utils';
import { formatRupiah } from '@/lib/money';

/**
 * Satu sel ringkasan, bukan kartu sendiri.
 * Semua sel duduk dalam satu blok bergaris seperti kepala buku kas.
 */
export function KpiCard({
  label,
  value,
  tone = 'neutral',
  footer,
  emphasis = false,
  className,
}: {
  label: string;
  value: number;
  tone?: 'neutral' | 'income' | 'expense';
  footer?: React.ReactNode;
  emphasis?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('min-w-0 bg-card px-4 py-4 sm:px-5 sm:py-5', className)}>
      <p className="text-[11px] text-muted-foreground sm:text-xs">{label}</p>

      <p
        className={cn(
          'tabular mt-2 break-words font-semibold [overflow-wrap:anywhere]',
          emphasis
            ? 'text-[clamp(1.05rem,5vw,2rem)] tracking-[-0.01em]'
            : 'text-[clamp(0.95rem,3.6vw,1.25rem)]',
          tone === 'income' && 'text-income',
          tone === 'expense' && 'text-expense',
        )}
      >
        {formatRupiah(value)}
      </p>

      {footer && <div className="mt-1.5 min-w-0">{footer}</div>}
    </div>
  );
}
