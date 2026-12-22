import { createElement } from 'react';
import {
  Utensils,
  Car,
  ShoppingBag,
  Clapperboard,
  Receipt,
  HeartPulse,
  GraduationCap,
  Ellipsis,
  Briefcase,
  Gift,
  TrendingUp,
  HandCoins,
  Circle,
  ArrowLeftRight,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const ICONS: Record<string, LucideIcon> = {
  utensils: Utensils,
  car: Car,
  'shopping-bag': ShoppingBag,
  clapperboard: Clapperboard,
  receipt: Receipt,
  'heart-pulse': HeartPulse,
  'graduation-cap': GraduationCap,
  ellipsis: Ellipsis,
  briefcase: Briefcase,
  gift: Gift,
  'trending-up': TrendingUp,
  'hand-coins': HandCoins,
  circle: Circle,
  'arrow-left-right': ArrowLeftRight,
  wallet: Wallet,
};

export function getCategoryIcon(name: string): LucideIcon {
  return ICONS[name] ?? Circle;
}

/**
 * Ikon kategori dalam kotak netral. Warna kategori tidak dipakai di sini —
 * warna di aplikasi ini hanya milik pemasukan, pengeluaran, dan peringatan.
 */
export function CategoryIcon({
  icon,
  size = 'md',
  className,
}: {
  icon: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const box = size === 'sm' ? 'size-7' : size === 'lg' ? 'size-10' : 'size-8';
  const glyph = size === 'sm' ? 'size-3.5' : size === 'lg' ? 'size-5' : 'size-4';

  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-muted-foreground',
        box,
        className,
      )}
      aria-hidden
    >
      {/* createElement: menghindari variabel komponen yang dibuat saat render */}
      {createElement(getCategoryIcon(icon), { className: glyph, strokeWidth: 1.75 })}
    </span>
  );
}
