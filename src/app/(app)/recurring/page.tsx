import { Repeat } from 'lucide-react';
import { requireUser } from '@/lib/session';
import { listRecurringTransactions } from '@/server/queries/recurring';
import { listCategoriesFlat } from '@/server/queries/categories';
import { listWalletsWithBalance } from '@/server/queries/wallets';
import { EmptyState } from '@/components/shared/empty-state';
import { RecurringTransactionCard } from '@/components/recurring/recurring-transaction-card';
import { RecurringTransactionDialog } from '@/components/recurring/recurring-transaction-dialog';

export const metadata = { title: 'Transaksi Berulang' };

export default async function RecurringPage() {
  const user = await requireUser();

  const [recurrings, categories, walletData] = await Promise.all([
    listRecurringTransactions(user.id, { includeInactive: true }),
    listCategoriesFlat(user.id),
    listWalletsWithBalance(user.id),
  ]);

  const wallets = walletData.map((w) => ({ id: w.id, name: w.name, icon: w.icon }));

  const active = recurrings.filter((r: { isActive: boolean }) => r.isActive);
  const inactive = recurrings.filter((r: { isActive: boolean }) => !r.isActive);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold sm:text-xl">Transaksi Berulang</h1>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            Otomatis tercatat setiap periode tanpa input manual
          </p>
        </div>
        <RecurringTransactionDialog categories={categories} wallets={wallets} />
      </div>

      {recurrings.length === 0 ? (
        <EmptyState
          icon={<Repeat className="size-5" strokeWidth={1.75} />}
          title="Belum ada transaksi berulang"
          description="Tambahkan transaksi rutin seperti gaji, tagihan listrik, atau langganan agar otomatis tercatat."
          action={<RecurringTransactionDialog categories={categories} wallets={wallets} />}
        />
      ) : (
        <div className="space-y-5">
          {active.length > 0 && (
            <section>
              <h2 className="mb-2 flex items-baseline gap-1.5 px-1 text-xs text-muted-foreground">
                Aktif
                <span className="tabular">({active.length})</span>
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {active.map((r) => (
                  <RecurringTransactionCard
                    key={r.id}
                    recurring={r}
                    categories={categories}
                    wallets={wallets}
                  />
                ))}
              </div>
            </section>
          )}

          {inactive.length > 0 && (
            <section>
              <h2 className="mb-2 flex items-baseline gap-1.5 px-1 text-xs text-muted-foreground">
                Tidak aktif
                <span className="tabular">({inactive.length})</span>
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {inactive.map((r) => (
                  <RecurringTransactionCard
                    key={r.id}
                    recurring={r}
                    categories={categories}
                    wallets={wallets}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
