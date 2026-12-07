'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ArrowLeftRight, PieChart, Target, Tags, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PrefetchLink } from '@/components/layout/prefetch-link';

const ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/transactions', label: 'Transaksi', icon: ArrowLeftRight },
  { href: '/reports', label: 'Laporan', icon: PieChart },
  { href: '/budgets', label: 'Anggaran', icon: Target },
  { href: '/categories', label: 'Kategori', icon: Tags },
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
        className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 z-40 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/25 transition active:scale-95 lg:hidden"
      >
        <Plus className="size-6" strokeWidth={2.5} />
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
        'flex min-w-0 flex-1 flex-col items-center gap-0.5 px-0.5 py-2.5 text-[10px] font-medium whitespace-nowrap transition-colors',
        active ? 'text-primary' : 'text-muted-foreground',
      )}
    >
      <Icon className="size-5" strokeWidth={active ? 2.4 : 1.9} />
      {label}
    </PrefetchLink>
  );
}
