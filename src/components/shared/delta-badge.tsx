import { cn } from '@/lib/utils';
import { formatPercent } from '@/lib/money';

/**
 * Delta vs periode sebelumnya.
 * `invert` dipakai untuk pengeluaran: naik = buruk, turun = baik.
 */
export function DeltaBadge({
  value,
  invert = false,
  className,
}: {
  value: number | null;
  invert?: boolean;
  className?: string;
}) {
  if (value === null) {
    return (
      <span className={cn('text-[11px] text-muted-foreground', className)}>
        belum ada pembanding
      </span>
    );
  }

  const rounded = Math.round(value * 10) / 10;
  const isFlat = Math.abs(rounded) < 0.05;
  const isUp = rounded > 0;

  // arah "baik" tergantung konteks
  const good = invert ? !isUp : isUp;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px]',
        isFlat
          ? 'bg-secondary text-muted-foreground'
          : good
            ? 'bg-income/15 text-income'
            : 'bg-expense/15 text-expense',
        className,
      )}
    >
      <span className="tabular font-semibold">
        {isFlat ? 'sama' : `${isUp ? '+' : '−'}${formatPercent(Math.abs(rounded), 1)}`}
      </span>
      <span className="text-muted-foreground">vs periode lalu</span>
    </span>
  );
}
