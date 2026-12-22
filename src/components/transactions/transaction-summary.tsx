import { cn } from '@/lib/utils';
import { formatRupiah } from '@/lib/money';
import { formatFriendlyDate } from '@/lib/dates';

const TYPE_META = {
  income: { label: 'Pemasukan', sign: '+', tone: 'bg-income/15 text-income' },
  expense: { label: 'Pengeluaran', sign: '−', tone: 'bg-expense/15 text-expense' },
  transfer: { label: 'Transfer', sign: '', tone: 'bg-secondary text-foreground' },
} as const;

/**
 * Ringkasan transaksi ala kartu detail (DESIGN.md):
 * nominal hero 32–36px, badge status lime, lalu tanggal.
 */
export function TransactionSummary({
  type,
  amount,
  description,
  occurredOn,
}: {
  type: 'income' | 'expense' | 'transfer';
  amount: number;
  description: string;
  occurredOn: string;
}) {
  const meta = TYPE_META[type];

  return (
    <section className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card px-5 py-6 text-center">
      <span
        className={cn(
          'rounded-full px-2.5 py-1 text-[11px] font-semibold',
          meta.tone,
        )}
      >
        {meta.label}
      </span>

      <p
        className={cn(
          'tabular text-[clamp(1.75rem,8vw,2.25rem)] leading-none font-semibold tracking-[-0.02em] break-words [overflow-wrap:anywhere]',
          type === 'income' && 'text-income',
          type === 'expense' && 'text-expense',
        )}
      >
        {meta.sign}
        {formatRupiah(amount)}
      </p>

      <p className="text-sm text-muted-foreground">{description}</p>
      <p className="tabular text-[11px] text-muted-foreground">
        {formatFriendlyDate(new Date(`${occurredOn}T00:00:00`))}
      </p>
    </section>
  );
}
