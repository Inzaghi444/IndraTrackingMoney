'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState, useTransition } from 'react';
import { LogOut, Moon, Sun, User, Wallet, Search, Hash } from 'lucide-react';
import { useTheme } from 'next-themes';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { PrefetchLink } from '@/components/layout/prefetch-link';
import { UserAvatar } from '@/components/shared/user-avatar';
import { signOut } from '@/lib/auth-client';
import { cn } from '@/lib/utils';

export function Topbar({
  user,
}: {
  user: { name: string; email: string; image: string | null };
}) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [isPending, startTransition] = useTransition();
  const [menuOpen, setMenuOpen] = useState(false);

  // Header buku kas: tanggal hari ini, bukan sapaan.
  const today = useMemo(
    () =>
      new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date()),
    [],
  );

  function handleLogout() {
    startTransition(async () => {
      await signOut();
      toast.success('Kamu sudah keluar.');
      router.push('/login');
      router.refresh();
    });
  }

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/90 px-4 backdrop-blur-sm sm:px-6">
      {/* Mobile: brand */}
      <PrefetchLink href="/dashboard" className="flex items-center gap-2 lg:hidden">
        <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Wallet className="size-4" strokeWidth={2} />
        </span>
        <span className="text-sm font-semibold">IndraTrackingMoney</span>
      </PrefetchLink>

      {/* Desktop: tanggal buku kas */}
      <p className="tabular hidden truncate text-xs text-muted-foreground lg:block">{today}</p>

      {/* Pemicu command palette — membuka lewat keyboard shortcut yang sama */}
      <button
        onClick={() => {
          document.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }),
          );
        }}
        className="hidden items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:flex"
        aria-label="Cari transaksi atau perintah"
      >
        <Search className="size-3.5" strokeWidth={1.75} />
        <span>Cari...</span>
        <kbd className="ml-4 rounded border border-border bg-muted px-1.5 font-mono text-[10px]">
          ⌘K
        </kbd>
      </button>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
          aria-label="Ganti tema"
          className="relative"
        >
          <Sun
            className={cn(
              'size-4 transition-[transform,opacity] duration-200',
              resolvedTheme === 'dark' ? 'rotate-0 opacity-100' : 'rotate-90 opacity-0',
            )}
            strokeWidth={1.75}
          />
          <Moon
            className={cn(
              'absolute size-4 transition-[transform,opacity] duration-200',
              resolvedTheme === 'dark' ? '-rotate-90 opacity-0' : 'rotate-0 opacity-100',
            )}
            strokeWidth={1.75}
          />
        </Button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            aria-label="Menu akun"
            aria-expanded={menuOpen}
          >
            <UserAvatar image={user.image} name={user.name} size="sm" />
          </button>

          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setMenuOpen(false)}
                aria-hidden
              />
              <div className="absolute right-0 top-11 z-40 w-56 animate-slide-up rounded-xl border border-border bg-popover p-1.5 shadow-[0_24px_64px_-32px_rgba(0,0,0,0.7)]">
                <div className="flex items-center gap-2.5 border-b border-border px-2.5 py-2">
                  <UserAvatar image={user.image} name={user.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </div>
                <PrefetchLink
                  href="/wallets"
                  eager={false}
                  onClick={() => setMenuOpen(false)}
                  className="mt-1 flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <Wallet className="size-4" strokeWidth={1.75} />
                  Dompet
                </PrefetchLink>
                <PrefetchLink
                  href="/tags"
                  eager={false}
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <Hash className="size-4" strokeWidth={1.75} />
                  Tag
                </PrefetchLink>
                <PrefetchLink
                  href="/settings"
                  eager={false}
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <User className="size-4" strokeWidth={1.75} />
                  Pengaturan akun
                </PrefetchLink>
                <button
                  onClick={handleLogout}
                  disabled={isPending}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-sm text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
                >
                  <LogOut className="size-4" strokeWidth={1.75} />
                  {isPending ? 'Keluar...' : 'Keluar'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
