'use client';

import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ArrowLeftRight,
  PieChart,
  Target,
  Tags,
  Settings,
  Wallet,
  Repeat,
  Hash,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { PrefetchLink } from '@/components/layout/prefetch-link';

export const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/transactions', label: 'Transaksi', icon: ArrowLeftRight },
  { href: '/wallets', label: 'Dompet', icon: Wallet },
  { href: '/reports', label: 'Laporan', icon: PieChart },
  { href: '/budgets', label: 'Anggaran', icon: Target },
  { href: '/recurring', label: 'Berulang', icon: Repeat },
  { href: '/categories', label: 'Kategori', icon: Tags },
  { href: '/tags', label: 'Tag', icon: Hash },
] as const;

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-border bg-card lg:flex">
      <div className="flex h-14 items-center gap-2.5 px-4">
        <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Wallet className="size-4" strokeWidth={2} />
        </span>
        <span className="text-sm font-semibold">IndraTrackingMoney</span>
      </div>

      <nav className="flex-1 space-y-0.5 px-2 py-3">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <PrefetchLink
              key={href}
              href={href}
              className={cn(
                'relative flex h-9 items-center gap-2.5 rounded-lg px-3 text-sm',
                'transition-colors duration-150',
                active
                  ? 'bg-secondary font-semibold text-foreground'
                  : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground',
              )}
            >
              {active && (
                <span
                  className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-primary"
                  aria-hidden
                />
              )}
              <Icon className="size-4 shrink-0" strokeWidth={1.75} />
              {label}
            </PrefetchLink>
          );
        })}
      </nav>

      <div className="border-t border-border p-2">
        <PrefetchLink
          href="/settings"
          className={cn(
            'relative flex h-9 items-center gap-2.5 rounded-lg px-3 text-sm',
            'transition-colors duration-150',
            pathname.startsWith('/settings')
              ? 'bg-secondary font-semibold text-foreground'
              : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground',
          )}
        >
          {pathname.startsWith('/settings') && (
            <span
              className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-primary"
              aria-hidden
            />
          )}
          <Settings className="size-4 shrink-0" strokeWidth={1.75} />
          Pengaturan
        </PrefetchLink>
      </div>
    </aside>
  );
}
