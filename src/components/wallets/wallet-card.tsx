'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';
import { Archive, Loader2, Pencil, RotateCcw, Star } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { WalletIcon } from '@/components/wallets/wallet-icon';
import { WalletFormDialog } from '@/components/wallets/wallet-form-dialog';
import { archiveWallet, restoreWallet, setDefaultWallet } from '@/server/actions/wallets';
import { formatRupiah } from '@/lib/money';
import { cn } from '@/lib/utils';

export type WalletCardData = {
  id: string;
  name: string;
  type: string;
  color: string;
  icon: string;
  isDefault: boolean;
  isArchived: boolean;
  initialBalance: number;
  balance: number;
  transactionCount: number;
};

const TYPE_LABELS: Record<string, string> = {
  cash: 'Tunai',
  bank: 'Bank',
  ewallet: 'E-wallet',
  credit: 'Kartu kredit',
  investment: 'Investasi',
};

export function WalletCard({ wallet }: { wallet: WalletCardData }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleSetDefault() {
    startTransition(async () => {
      const result = await setDefaultWallet({ id: wallet.id });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(`"${wallet.name}" sekarang jadi dompet utama.`);
      router.refresh();
    });
  }

  function handleArchive() {
    startTransition(async () => {
      const result = await archiveWallet({ id: wallet.id });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(`Dompet "${wallet.name}" diarsipkan.`, {
        action: {
          label: 'Urungkan',
          onClick: () => {
            void restoreWallet({ id: wallet.id }).then((restored) => {
              if (restored.ok) {
                toast.success('Dompet dipulihkan.');
                router.refresh();
              } else {
                toast.error(restored.error);
              }
            });
          },
        },
      });
      router.refresh();
    });
  }

  function handleRestore() {
    startTransition(async () => {
      const result = await restoreWallet({ id: wallet.id });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(`Dompet "${wallet.name}" dipulihkan.`);
      router.refresh();
    });
  }

  return (
    <Card className="gap-0 p-4">
      <div className="flex min-w-0 items-start gap-3">
        <WalletIcon icon={wallet.icon} color={wallet.color} />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span className="truncate text-sm font-semibold">{wallet.name}</span>
            {wallet.isDefault && !wallet.isArchived && (
              <Badge tone="primary">utama</Badge>
            )}
            {wallet.isArchived && <Badge tone="neutral">diarsipkan</Badge>}
          </div>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {TYPE_LABELS[wallet.type] ?? wallet.type}
          </p>
        </div>
        <p
          className={cn(
            'tabular shrink-0 text-right text-sm font-semibold',
            wallet.balance < 0 && 'text-expense',
          )}
        >
          {formatRupiah(wallet.balance)}
        </p>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-2">
        <span className="text-[11px] text-muted-foreground">
          {wallet.transactionCount} transaksi
        </span>

        {wallet.isArchived ? (
          <IconButton
            label="Pulihkan dompet"
            onClick={handleRestore}
            disabled={pending}
            className="w-auto gap-1 px-2 text-[11px] font-medium text-primary"
          >
            <RotateCcw className="size-3.5" />
            Pulihkan
          </IconButton>
        ) : (
          <div className="flex items-center gap-0.5">
            {!wallet.isDefault && (
              <IconButton
                label="Jadikan dompet utama"
                onClick={handleSetDefault}
                disabled={pending}
              >
                <Star className="size-4" />
              </IconButton>
            )}

            <WalletFormDialog
              initial={{
                id: wallet.id,
                name: wallet.name,
                type: wallet.type,
                initialBalance: wallet.initialBalance,
                color: wallet.color,
                icon: wallet.icon,
              }}
              trigger={
                <IconButton label="Ubah dompet" disabled={pending}>
                  <Pencil className="size-4" />
                </IconButton>
              }
            />

            <IconButton
              label="Arsipkan dompet"
              onClick={handleArchive}
              disabled={pending}
            >
              {pending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Archive className="size-4" />
              )}
            </IconButton>
          </div>
        )}
      </div>
    </Card>
  );
}

function IconButton({
  label,
  children,
  className,
  ...props
}: React.ComponentProps<'button'> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'flex size-8 items-center justify-center rounded-md text-muted-foreground transition hover:bg-accent hover:text-foreground disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
