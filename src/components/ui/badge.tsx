import { cn } from '@/lib/utils';

type Tone = 'neutral' | 'income' | 'expense' | 'warning' | 'primary';

/**
 * Label kecil, bukan pill. Warna hanya dipakai kalau membawa arti.
 */
const tones: Record<Tone, string> = {
  neutral: 'text-muted-foreground',
  income: 'text-income',
  expense: 'text-expense',
  warning: 'text-warning',
  primary: 'text-foreground',
};

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-[11px] font-medium whitespace-nowrap',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
