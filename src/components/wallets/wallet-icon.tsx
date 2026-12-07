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
  color,
  size = 'md',
  className,
}: {
  icon: string;
  color: string;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const Icon = ICONS[icon] ?? Wallet;
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full',
        size === 'sm' ? 'size-8' : 'size-10',
        className,
      )}
      style={{ backgroundColor: `${color}1F`, color }}
      aria-hidden
    >
      <Icon className={size === 'sm' ? 'size-4' : 'size-5'} />
    </span>
  );
}
