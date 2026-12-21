'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';
import { Pause, Play, Trash2, Pencil, Loader2 } from 'lucide-react';

import type { RecurringTransactionRow } from '@/server/queries/recurring';
import { Card } from '@/components/ui/card';
import { CategoryIcon } from '@/components/shared/category-icon';
import { WalletIcon } from '@/components/wallets/wallet-icon';
import { MoneyAmount } from '@/components/shared/money-amount';
import { formatRecurringSchedule } from '@/lib/recurring';
import { formatFriendlyDate } from '@/lib/dates';
import {
  toggleRecurringTransaction,
  deleteRecurringTransaction,
} from '@/server/actions/recurring';
import { RecurringTransactionDialog } from './recurring-transaction-dialog';
import { cn } from '@/lib/utils';

export function RecurringTransactionCard({
  recurring,
  categories,
  wallets,
}: {
  recurring: RecurringTransactionRow;
  categories: { id: string; name: string; type: string }[];
  wallets: { id: string; name: string; icon: string }[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleToggle() {
    startTransition(async () => {
      const result = await toggleRecurringTransaction({
        id: recurring.id,
        isActive: !recurring.isActive,
      });

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success(recurring.isActive ? 'Dijeda' : 'Diaktifkan kembali');
      router.refresh();
    });
  }

  function handleDelete() {
    if (!confirm(`Hapus transaksi berulang "${recurring.description}"?`)) return;

    startTransition(async () => {
      const result = await deleteRecurringTransaction({ id: recurring.id });

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success('Transaksi berulang dihapus');
      router.refresh();
    });
  }

  const schedule = formatRecurringSchedule(
    recurring.frequency,
    recurring.interval,
    recurring.dayOfMonth,
    recurring.dayOfWeek,
  );

  const nextText = recurring.isActive
    ? `Berikutnya: ${formatFriendlyDate(recurring.nextOccurrence)}`
    : 'Dijeda';

  return (
    <Card className={cn('p-4 sm:p-5', !recurring.isActive && 'opacity-60')}>
      <div className="flex items-start gap-3">
        {recurring.type === 'transfer' ? (
          <WalletIcon icon={recurring.walletIcon} />
        ) : (
          <CategoryIcon icon={recurring.categoryIcon ?? 'circle'} />
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{recurring.description}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {recurring.type === 'transfer'
                  ? `${recurring.walletName} → ${recurring.transferWalletName}`
                  : `${recurring.categoryName} · ${recurring.walletName}`}
              </p>
            </div>
            <MoneyAmount value={Number(recurring.amount)} type={recurring.type} className="text-sm" />
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-2">
            <div className="min-w-0 text-[11px] text-muted-foreground">
              <p className="truncate">{schedule}</p>
              <p className="mt-0.5">{nextText}</p>
            </div>

            <div className="flex shrink-0 items-center gap-0.5">
              <IconButton
                label={recurring.isActive ? 'Jeda' : 'Aktifkan'}
                onClick={handleToggle}
                disabled={pending}
              >
                {recurring.isActive ? (
                  <Pause className="size-4" strokeWidth={1.75} />
                ) : (
                  <Play className="size-4" strokeWidth={1.75} />
                )}
              </IconButton>

              <RecurringTransactionDialog
                categories={categories}
                wallets={wallets}
                initial={recurring}
                trigger={
                  <IconButton label="Edit" disabled={pending}>
                    <Pencil className="size-4" strokeWidth={1.75} />
                  </IconButton>
                }
              />

              <IconButton label="Hapus" onClick={handleDelete} disabled={pending}>
                {pending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Trash2 className="size-4" strokeWidth={1.75} />
                )}
              </IconButton>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

function IconButton({
  label,
  children,
  ...props
}: React.ComponentProps<'button'> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-50"
      {...props}
    >
      {children}
    </button>
  );
}
