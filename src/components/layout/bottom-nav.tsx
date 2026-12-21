'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ArrowLeftRight, PieChart, Target, Repeat, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PrefetchLink } from '@/components/layout/prefetch-link';

const ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/transactions', label: 'Transaksi', icon: ArrowLeftRight },
  { href: '/reports', label: 'Laporan', icon: PieChart },
  { href: '/budgets', label: 'Anggaran', icon: Target },
  { href: '/recurring', label: 'Berulang', icon: Repeat },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm lg:hidden">
        <div className="flex items-stretch justify-around">
          {ITEMS.map((item) => (
            <NavLink key={item.href} {...item} active={pathname.startsWith(item.href)} />
          ))}
        </div>
      </nav>

      {/* FAB — aksi utama tetap dalam jangkauan jempol tanpa menutupi tab */}
      <Link
        href="/transactions?new=1"
        aria-label="Catat transaksi baru"
        className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-4 z-40 flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_8px_20px_-8px_rgba(20,19,15,0.5)] transition-[transform,background-color] duration-150 active:scale-95 lg:hidden"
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
        'relative flex min-w-0 flex-1 flex-col items-center gap-1 px-0.5 py-2 text-[10px] leading-none whitespace-nowrap',
        'transition-colors duration-150',
        active ? 'font-medium text-foreground' : 'text-muted-foreground',
      )}
    >
      {active && (
        <span className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-primary" aria-hidden />
      )}
      <Icon className="size-5" strokeWidth={1.75} />
      {label}
    </PrefetchLink>
  );
}
