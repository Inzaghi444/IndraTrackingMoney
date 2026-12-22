'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';
import { Archive, Loader2, Pencil, RotateCcw, Star } from 'lucide-react';

import { Card } from '@/components/ui/card';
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
    <Card className="relative gap-0 overflow-hidden p-4">
      {/* Pita warna dompet: satu-satunya tempat warna pilihan pengguna muncul */}
      <span
        className="absolute inset-x-0 top-0 h-1"
        style={{ backgroundColor: wallet.color }}
        aria-hidden
      />

      <div className="flex min-w-0 items-start gap-3">
        <WalletIcon icon={wallet.icon} className="text-foreground" />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <span className="truncate text-sm font-semibold">{wallet.name}</span>
            {wallet.isDefault && !wallet.isArchived && (
              <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                Utama
              </span>
            )}
            {wallet.isArchived && (
              <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                Diarsipkan
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {TYPE_LABELS[wallet.type] ?? wallet.type}
          </p>
        </div>
      </div>

      <p
        className={cn(
          'tabular mt-3 text-[clamp(1.25rem,5vw,1.5rem)] leading-tight font-semibold tracking-[-0.01em]',
          wallet.balance < 0 && 'text-expense',
        )}
      >
        {formatRupiah(wallet.balance)}
      </p>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-2">
        <span className="tabular text-[11px] text-muted-foreground">
          {wallet.transactionCount} transaksi
        </span>

        {wallet.isArchived ? (
          <IconButton
            label="Pulihkan dompet"
            onClick={handleRestore}
            disabled={pending}
            className="w-auto gap-1 px-2 text-[11px] font-medium"
          >
            <RotateCcw className="size-3.5" strokeWidth={1.75} />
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
                <Star className="size-4" strokeWidth={1.75} />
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
                  <Pencil className="size-4" strokeWidth={1.75} />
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
                <Archive className="size-4" strokeWidth={1.75} />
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
        'flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
