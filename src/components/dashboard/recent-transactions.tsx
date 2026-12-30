import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Receipt } from 'lucide-react';
import { CategoryIcon } from '@/components/shared/category-icon';
import { MoneyAmount } from '@/components/shared/money-amount';
import { EmptyState } from '@/components/shared/empty-state';
import { formatFriendlyDate } from '@/lib/dates';

export type RecentItem = {
  id: string;
  type: 'income' | 'expense' | 'transfer';
  amount: number;
  description: string;
  occurredOn: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string;
  walletName: string;
};

export function RecentTransactions({ items }: { items: RecentItem[] }) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={<Receipt className="size-5" strokeWidth={1.75} />}
        title="Belum ada transaksi"
        description="Catat pengeluaran pertamamu supaya ringkasan di halaman ini mulai terisi."
        className="border-0 py-8"
      />
    );
  }

  return (
    <div>
      <ul className="stagger-children divide-y divide-border">
        {items.map((t, idx) => (
          <li key={t.id} style={{ '--stagger-index': Math.min(idx, 10) } as CSSProperties}>
            <Link
              href={`/transactions/${t.id}/edit`}
              className="-mx-2 flex h-14 items-center gap-3 rounded-md px-2 transition-colors hover:bg-secondary/60"
            >
              <CategoryIcon icon={t.categoryIcon} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{t.description}</p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {t.categoryName} · {t.walletName} ·{' '}
                  <span className="tabular">
                    {formatFriendlyDate(new Date(`${t.occurredOn}T00:00:00`))}
                  </span>
                </p>
              </div>
              <MoneyAmount value={t.amount} type={t.type} className="shrink-0 text-sm" />
            </Link>
          </li>
        ))}
      </ul>

      <Link
        href="/transactions"
        className="mt-3 inline-block text-xs text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
      >
        Lihat semua transaksi
      </Link>
    </div>
  );
}
