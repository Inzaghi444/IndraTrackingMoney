'use client';

import { useState, useTransition } from 'react';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Trash2, Loader2, Hash } from 'lucide-react';

import { CategoryIcon } from '@/components/shared/category-icon';
import { MoneyAmount } from '@/components/shared/money-amount';
import { formatFriendlyDate } from '@/lib/dates';
import { formatRupiah } from '@/lib/money';
import { cn } from '@/lib/utils';
import { deleteTransaction, restoreTransaction } from '@/server/actions/transactions';
import type { TransactionListItem } from '@/server/queries/transactions';

/**
 * Daftar transaksi dikelompokkan per tanggal.
 * Hapus memakai soft delete + undo toast (bukan modal konfirmasi),
 * karena menghapus transaksi adalah aksi yang sering & mudah dibatalkan.
 */
export function TransactionList({ items }: { items: TransactionListItem[] }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const groups = groupByDate(items);

  function handleDelete(item: TransactionListItem) {
    setRemovingId(item.id);

    window.setTimeout(() => {
      setDeletingId(item.id);
      startTransition(async () => {
        const result = await deleteTransaction({ id: item.id });
        setDeletingId(null);

        if (!result.ok) {
          setRemovingId(null);
          toast.error(result.error);
          return;
        }

        toast.success('Transaksi dihapus', {
          description: item.description,
          action: {
            label: 'Urungkan',
            onClick: async () => {
              const restore = await restoreTransaction({ id: item.id });
              if (restore.ok) {
                toast.success('Transaksi dikembalikan');
                router.refresh();
              } else {
                toast.error('Gagal mengembalikan transaksi');
              }
            },
          },
          duration: 6000,
        });

        router.refresh();
      });
    }, 190);
  }

  return (
    <div className="space-y-4">
      {groups.map((group) => {
        const dayTotal = group.items.reduce(
          (sum, t) =>
            t.type === 'income' ? sum + t.amount : t.type === 'expense' ? sum - t.amount : sum,
          0,
        );

        return (
          <section key={group.date}>
            <div className="mb-1.5 flex items-baseline justify-between gap-2 px-1">
              <h3 className="text-xs font-semibold text-muted-foreground">
                {formatFriendlyDate(new Date(`${group.date}T00:00:00`))}
              </h3>
              <span className="tabular text-[11px] text-muted-foreground">
                {dayTotal >= 0 ? '+' : '−'}
                {formatRupiah(Math.abs(dayTotal))}
              </span>
            </div>

            <ul className="stagger-children overflow-hidden rounded-xl border border-border bg-card">
              {group.items.map((t, idx) => (
                <li
                  key={t.id}
                  className={cn(
                    idx > 0 && 'border-t border-border',
                    removingId === t.id && 'animate-slide-out-left',
                  )}
                  style={{ '--stagger-index': Math.min(idx, 10) } as CSSProperties}
                >
                  <div className="group flex min-h-14 items-center gap-3 px-3.5 py-2 transition-colors hover:bg-secondary/50">
                    <Link
                      href={`/transactions/${t.id}/edit`}
                      className="flex min-w-0 flex-1 items-center gap-3"
                    >
                      <CategoryIcon icon={t.categoryIcon} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{t.description}</p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {t.type === 'transfer'
                            ? `${t.walletName} → ${t.transferWalletName ?? '—'}`
                            : `${t.categoryName} · ${t.walletName}`}
                        </p>
                        {t.tags.length > 0 && (
                          <span className="mt-1 flex flex-wrap items-center gap-1">
                            {t.tags.map((tag) => (
                              <span
                                key={tag}
                                className="inline-flex items-center gap-0.5 rounded-full bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground"
                              >
                                <Hash className="size-2.5" strokeWidth={2} />
                                {tag}
                              </span>
                            ))}
                          </span>
                        )}
                      </div>
                      <MoneyAmount
                        value={t.amount}
                        type={t.type}
                        className="shrink-0 text-sm"
                      />
                    </Link>

                    <button
                      onClick={() => handleDelete(t)}
                      disabled={deletingId === t.id}
                      className="rounded-md p-1.5 text-muted-foreground opacity-0 transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:opacity-100 group-hover:opacity-100 disabled:opacity-50"
                      aria-label={`Hapus ${t.description}`}
                    >
                      {deletingId === t.id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="size-3.5" strokeWidth={1.75} />
                      )}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function groupByDate(items: TransactionListItem[]) {
  const map = new Map<string, TransactionListItem[]>();
  for (const item of items) {
    const list = map.get(item.occurredOn) ?? [];
    list.push(item);
    map.set(item.occurredOn, list);
  }
  return Array.from(map.entries())
    .map(([date, list]) => ({ date, items: list }))
    .sort((a, b) => b.date.localeCompare(a.date));
}
