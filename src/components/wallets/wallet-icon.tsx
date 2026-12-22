import {
  Banknote,
  Coins,
  CreditCard,
  Landmark,
  PiggyBank,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export const WALLET_ICON_OPTIONS = [
  { value: 'wallet', label: 'Dompet' },
  { value: 'banknote', label: 'Tunai' },
  { value: 'landmark', label: 'Bank' },
  { value: 'credit-card', label: 'Kartu' },
  { value: 'smartphone', label: 'E-wallet' },
  { value: 'piggy-bank', label: 'Tabungan' },
  { value: 'coins', label: 'Koin' },
] as const;

const ICONS: Record<string, typeof Wallet> = {
  wallet: Wallet,
  banknote: Banknote,
  landmark: Landmark,
  'credit-card': CreditCard,
  smartphone: Smartphone,
  'piggy-bank': PiggyBank,
  coins: Coins,
};

export function WalletIcon({
  icon,
  size = 'md',
  className,
}: {
  icon: string;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const Icon = ICONS[icon] ?? Wallet;
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-muted-foreground',
        size === 'sm' ? 'size-7' : 'size-9',
        className,
      )}
      aria-hidden
    >
      <Icon className={size === 'sm' ? 'size-3.5' : 'size-4'} strokeWidth={1.75} />
    </span>
  );
}
