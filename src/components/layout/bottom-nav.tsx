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
 * Pill aktif meluncur antar tab (CSS transform) — tanpa library.
 */
export function BottomNav() {
  const pathname = usePathname();
  const activeIndex = ITEMS.findIndex((item) => pathname.startsWith(item.href));

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden">
        <nav className="pointer-events-auto relative mx-auto flex max-w-md items-center rounded-full border border-border bg-card/95 p-1.5 backdrop-blur-sm">
          {/* Indikator pill: 5 kolom sama lebar, meluncur dengan translateX */}
          <span
            aria-hidden
            className={cn(
              'pointer-events-none absolute inset-y-1.5 left-1.5 w-[calc((100%-0.75rem)/5)] rounded-full bg-primary',
              'transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.2,0,0,1)]',
              activeIndex < 0 ? 'opacity-0' : 'opacity-100',
            )}
            style={{ transform: `translateX(${Math.max(activeIndex, 0) * 100}%)` }}
          />

          {ITEMS.map((item, idx) => (
            <NavLink key={item.href} {...item} active={idx === activeIndex} />
          ))}
        </nav>
      </div>

      {/* FAB — aksi utama tetap dalam jangkauan jempol tanpa menutupi tab */}
      <Link
        href="/transactions?new=1"
        aria-label="Catat transaksi baru"
        className="fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] right-4 z-40 flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_8px_20px_-8px_rgba(0,0,0,0.6)] transition-[transform,background-color] duration-150 active:scale-90 lg:hidden"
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
      aria-current={active ? 'page' : undefined}
      className={cn(
        'relative z-10 flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-full px-1 py-1.5 text-[10px] leading-none whitespace-nowrap',
        'transition-colors duration-150',
        active ? 'font-semibold text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
      )}
    >
      <Icon className="size-[18px]" strokeWidth={active ? 2 : 1.75} />
      {label}
    </PrefetchLink>
  );
}
