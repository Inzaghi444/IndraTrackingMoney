'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ArrowLeftRight, PieChart, Target, Repeat, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PrefetchLink } from '@/components/layout/prefetch-link';

const ITEMS = [
  { href: '/dashboard', label: 'Beranda', icon: LayoutDashboard },
  { href: '/transactions', label: 'Riwayat', icon: ArrowLeftRight },
  { href: '/wallets', label: 'Dompet', icon: Target },
  { href: '/reports', label: 'Insight', icon: PieChart },
  { href: '/recurring', label: 'Berulang', icon: Repeat },
] as const;

/**
 * Bottom nav kapsul (DESIGN.md): satu kapsul mengambang di atas canvas,
 * item aktif menjadi pill lime dengan tinta gelap.
 */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden">
        <nav className="pointer-events-auto mx-auto flex max-w-md items-center justify-between gap-1 rounded-full border border-border bg-card/95 p-1.5 backdrop-blur-sm">
          {ITEMS.map((item) => (
            <NavLink key={item.href} {...item} active={pathname.startsWith(item.href)} />
          ))}
        </nav>
      </div>

      {/* FAB — aksi utama tetap dalam jangkauan jempol tanpa menutupi tab */}
      <Link
        href="/transactions?new=1"
        aria-label="Catat transaksi baru"
        className="fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] right-4 z-40 flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_8px_20px_-8px_rgba(0,0,0,0.6)] transition-[transform,background-color] duration-150 active:scale-95 lg:hidden"
      >
        <Plus className="size-5" strokeWidth={2} />
      </Link>
    </>
  );
}

function NavLink({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  active: boolean;
}) {
  return (
    <PrefetchLink
      href={href}
      className={cn(
        'flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-full px-1 py-1.5 text-[10px] leading-none whitespace-nowrap',
        'transition-colors duration-150',
        active
          ? 'bg-primary font-semibold text-primary-foreground'
          : 'text-muted-foreground hover:text-foreground',
      )}
    >
      <Icon className="size-[18px]" strokeWidth={active ? 2 : 1.75} />
      {label}
    </PrefetchLink>
  );
}
