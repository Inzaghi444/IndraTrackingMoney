import Link from 'next/link';
import { ArrowLeftRight, ChevronDown, Wallet } from 'lucide-react';

import { requireUser } from '@/lib/session';
import { listWalletsWithBalance } from '@/server/queries/wallets';
import { formatRupiah } from '@/lib/money';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/shared/empty-state';
import { WalletCard } from '@/components/wallets/wallet-card';
import { WalletFormDialog } from '@/components/wallets/wallet-form-dialog';

export const metadata = { title: 'Dompet' };

export default async function WalletsPage() {
  const user = await requireUser();
  const wallets = await listWalletsWithBalance(user.id, { includeArchived: true });

  const active = wallets.filter((w) => !w.isArchived);
  const archived = wallets.filter((w) => w.isArchived);
  const total = active.reduce((sum, w) => sum + w.balance, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-lg font-semibold sm:text-xl">Dompet</h1>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            Sumber dana dan transfer antar dompet
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
          {active.length > 1 && (
            <Button variant="outline" size="sm" asChild>
              <Link href="/transactions?new=transfer">
                <ArrowLeftRight className="size-4" strokeWidth={1.75} />
                Transfer
              </Link>
            </Button>
          )}
          <WalletFormDialog />
        </div>
      </div>

      <Card className="p-4 sm:p-5">
        <p className="flex items-baseline gap-1.5 text-[11px] text-muted-foreground">
          Total saldo
          <span className="tabular">({active.length} dompet)</span>
        </p>
        <p className="tabular mt-1 text-[clamp(1.5rem,6vw,2rem)] leading-tight font-semibold tracking-[-0.02em]">
          {formatRupiah(total)}
        </p>
      </Card>

      {active.length === 0 ? (
        <EmptyState
          icon={<Wallet className="size-5" strokeWidth={1.75} />}
          title="Belum ada dompet aktif"
          description="Tambahkan dompet untuk mulai mencatat transaksi."
          action={<WalletFormDialog />}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {active.map((wallet) => (
            <WalletCard key={wallet.id} wallet={wallet} />
          ))}
        </div>
      )}

      {archived.length > 0 && (
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-lg border border-border px-3 py-2.5 text-xs text-muted-foreground transition-colors hover:bg-secondary/50">
            <span className="flex items-baseline gap-1.5">
              Dompet diarsipkan <span className="tabular">({archived.length})</span>
            </span>
            <ChevronDown className="size-4 transition-transform duration-150 group-open:rotate-180" strokeWidth={1.75} />
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {archived.map((wallet) => (
              <WalletCard key={wallet.id} wallet={wallet} />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
