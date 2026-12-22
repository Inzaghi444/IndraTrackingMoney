import { cn } from '@/lib/utils';
import { formatRupiah } from '@/lib/money';

/**
 * Menampilkan nominal dengan arah yang jelas:
 * income → +hijau, expense → −tinta, transfer → netral.
 * Di daftar, angka tetap tinta seperti buku kas; tanda minus sudah cukup.
 */
export function MoneyAmount({
  value,
  type,
  className,
  showSign = true,
}: {
  value: number;
  type?: 'income' | 'expense' | 'transfer';
  className?: string;
  showSign?: boolean;
}) {
  const sign = !showSign ? '' : type === 'income' ? '+' : type === 'expense' ? '−' : '';

  return (
    <span
      className={cn(
        'tabular font-semibold',
        type === 'income' && 'text-income',
        type === 'expense' && 'text-expense',
        className,
      )}
    >
      {sign}
      {formatRupiah(value)}
    </span>
  );
}
