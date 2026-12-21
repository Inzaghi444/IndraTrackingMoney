'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import {
  ArrowLeftRight,
  LayoutDashboard,
  PieChart,
  Target,
  Wallet,
  Tags,
  Repeat,
  Search,
  TrendingUp,
  TrendingDown,
  ArrowRightLeft,
  Calculator,
  CornerDownLeft,
  Hash,
} from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { formatRupiah } from '@/lib/money';
import { formatFriendlyDate } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { searchTransactionsAction } from '@/server/actions/search';
import type { PaletteTransaction } from '@/server/queries/transactions';

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard', keys: ['dashboard', 'beranda'] },
  { icon: ArrowLeftRight, label: 'Transaksi', href: '/transactions', keys: ['transaksi', 'transactions'] },
  { icon: Wallet, label: 'Dompet', href: '/wallets', keys: ['dompet', 'wallet'] },
  { icon: PieChart, label: 'Laporan', href: '/reports', keys: ['laporan', 'report'] },
  { icon: Target, label: 'Anggaran', href: '/budgets', keys: ['anggaran', 'budget'] },
  { icon: Repeat, label: 'Berulang', href: '/recurring', keys: ['recurring', 'berulang'] },
  { icon: Tags, label: 'Kategori', href: '/categories', keys: ['kategori', 'category'] },
  { icon: Hash, label: 'Tag', href: '/tags', keys: ['tag', 'label'] },
];

const RECENT_KEY = 'itm:recent-searches';

export function CommandPalette({
  recentTransactions = [],
}: {
  recentTransactions?: PaletteTransaction[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [resultState, setResultState] = useState<{
    query: string;
    items: PaletteTransaction[];
  }>({ query: '', items: [] });
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [, startTransition] = useTransition();
  const requestId = useRef(0);

  function loadRecentSearches() {
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      setRecentSearches(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      setRecentSearches([]);
    }
  }

  // Shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => {
          if (!prev) loadRecentSearches();
          return !prev;
        });
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  // Cari transaksi ke server saat query berubah (debounce 200ms).
  // Hasil disimpan bersama query-nya agar hasil usang tidak pernah tampil.
  useEffect(() => {
    if (!open) return;
    const q = search.trim();
    if (!q) return;

    const id = ++requestId.current;
    const timer = setTimeout(async () => {
      const res = await searchTransactionsAction(q);
      if (id !== requestId.current) return;
      if (res.ok) setResultState({ query: q, items: res.data });
    }, 200);

    return () => clearTimeout(timer);
  }, [search, open]);

  function rememberSearch(q: string) {
    const trimmed = q.trim();
    if (!trimmed) return;
    const next = [trimmed, ...recentSearches.filter((s) => s !== trimmed)].slice(0, 5);
    setRecentSearches(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      /* abaikan bila storage penuh/diblokir */
    }
  }

  function closeAnd(callback: () => void) {
    setOpen(false);
    setSearch('');
    setResultState({ query: '', items: [] });
    startTransition(callback);
  }

  function goToSearchPage(q: string) {
    rememberSearch(q);
    closeAnd(() => router.push(`/transactions?q=${encodeURIComponent(q)}&preset=all`));
  }

  const trimmedSearch = search.trim();
  const hasQuery = trimmedSearch.length > 0;
  const lowerQuery = trimmedSearch.toLowerCase();
  const results = resultState.query === trimmedSearch ? resultState.items : [];
  const isSearching = hasQuery && resultState.query !== trimmedSearch;
  const navMatches = hasQuery
    ? NAV_ITEMS.filter((item) =>
        `${item.label} ${item.keys.join(' ')}`.toLowerCase().includes(lowerQuery),
      )
    : NAV_ITEMS;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) loadRecentSearches();
        setOpen(next);
        if (!next) {
          setSearch('');
          setResultState({ query: '', items: [] });
        }
      }}
    >
      <DialogContent className="max-w-2xl p-0" showCloseButton={false}>
        <Command className="rounded-xl" shouldFilter={false} loop>
          <div className="flex items-center border-b border-border px-3">
            <Search className="mr-2 size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
            <Command.Input
              value={search}
              onValueChange={setSearch}
              placeholder="Cari transaksi, halaman, atau perintah..."
              className="flex h-11 w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground"
              autoFocus
            />
          </div>

          <Command.List className="max-h-[420px] overflow-y-auto p-2">
            {hasQuery && !isSearching && results.length === 0 && navMatches.length === 0 && (
              <div className="py-6 text-center text-sm text-muted-foreground">
                Tidak ada transaksi yang cocok.
              </div>
            )}

            {isSearching && (
              <div className="py-6 text-center text-sm text-muted-foreground">Mencari...</div>
            )}

            {/* Halaman yang cocok — didahulukan agar Enter langsung menavigasi */}
            {navMatches.length > 0 && (
              <Command.Group heading="Halaman">
                {navMatches.map((item) => (
                  <Command.Item
                    key={item.href}
                    value={`nav ${item.label} ${item.keys.join(' ')}`}
                    onSelect={() => closeAnd(() => router.push(item.href))}
                    className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm aria-selected:bg-secondary aria-selected:text-foreground"
                  >
                    <item.icon className="size-4 text-muted-foreground" strokeWidth={1.75} />
                    {item.label}
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            {/* Hasil pencarian transaksi (server-side) */}
            {hasQuery && results.length > 0 && (
              <Command.Group heading="Transaksi">
                {results.map((t) => (
                  <TransactionRow
                    key={t.id}
                    txn={t}
                    onSelect={() => {
                      rememberSearch(search);
                      closeAnd(() => router.push(`/transactions/${t.id}/edit`));
                    }}
                  />
                ))}
              </Command.Group>
            )}

            {/* Lihat semua hasil di halaman transaksi — baru muncul setelah pencarian selesai
                agar item pertama yang terpilih adalah transaksi teratas. */}
            {hasQuery && !isSearching && (
              <Command.Group heading="Pencarian">
                <Command.Item
                  value={`cari semua ${search}`}
                  onSelect={() => goToSearchPage(search)}
                  className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm aria-selected:bg-secondary aria-selected:text-foreground"
                >
                  <Search className="size-4 text-muted-foreground" strokeWidth={1.75} />
                  Lihat semua hasil untuk “{search.trim()}”
                  <CornerDownLeft className="ml-auto size-3.5 text-muted-foreground" />
                </Command.Item>
              </Command.Group>
            )}

            {/* Riwayat pencarian saat input kosong */}
            {!hasQuery && recentSearches.length > 0 && (
              <Command.Group heading="Pencarian Terakhir">
                {recentSearches.map((q) => (
                  <Command.Item
                    key={q}
                    value={`recent ${q}`}
                    onSelect={() => goToSearchPage(q)}
                    className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm aria-selected:bg-secondary aria-selected:text-foreground"
                  >
                    <Search className="size-4 text-muted-foreground" strokeWidth={1.75} />
                    {q}
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            {/* Transaksi terbaru saat input kosong */}
            {!hasQuery && recentTransactions.length > 0 && (
              <Command.Group heading="Transaksi Terbaru">
                {recentTransactions.map((t) => (
                  <TransactionRow
                    key={t.id}
                    txn={t}
                    onSelect={() => closeAnd(() => router.push(`/transactions/${t.id}/edit`))}
                  />
                ))}
              </Command.Group>
            )}

            {/* Aksi cepat */}
            {(!hasQuery || 'tambah transaksi baru catat'.includes(lowerQuery)) && (
              <Command.Group heading="Aksi Cepat">
                <Command.Item
                  value="aksi tambah transaksi baru catat"
                  onSelect={() => closeAnd(() => router.push('/transactions?new=1'))}
                  className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm aria-selected:bg-secondary aria-selected:text-foreground"
                >
                  <Calculator className="size-4 text-muted-foreground" strokeWidth={1.75} />
                  Catat Transaksi Baru
                </Command.Item>
              </Command.Group>
            )}
          </Command.List>

          <div className="flex items-center justify-between border-t border-border px-3 py-2 text-[11px] text-muted-foreground">
            <span className="hidden sm:inline">Coba: &gt;100rb · &lt;50k · grab</span>
            <span className="inline-flex items-center gap-1">
              <kbd className="pointer-events-none inline-flex h-5 select-none items-center rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-medium">
                ESC
              </kbd>
              tutup
            </span>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

function TransactionRow({ txn, onSelect }: { txn: PaletteTransaction; onSelect: () => void }) {
  return (
    <Command.Item
      value={`${txn.id} ${txn.description} ${txn.categoryName ?? ''} ${txn.walletName} ${txn.tags.join(' ')} ${txn.amount}`}
      onSelect={onSelect}
      className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 aria-selected:bg-secondary aria-selected:text-foreground"
    >
      {txn.type === 'income' ? (
        <TrendingUp className="size-4 shrink-0 text-income" strokeWidth={1.75} />
      ) : txn.type === 'expense' ? (
        <TrendingDown className="size-4 shrink-0 text-expense" strokeWidth={1.75} />
      ) : (
        <ArrowRightLeft className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm">{txn.description}</p>
        <p className="truncate text-[11px] text-muted-foreground">
          {txn.categoryName ? `${txn.categoryName} · ` : ''}
          {txn.walletName} · {formatFriendlyDate(new Date(`${txn.occurredOn}T00:00:00`))}
          {txn.tags.length > 0 ? ` · #${txn.tags.join(' #')}` : ''}
        </p>
      </div>
      <span
        className={cn(
          'tabular shrink-0 text-xs',
          txn.type === 'income' && 'text-income',
          txn.type === 'expense' && 'text-expense',
        )}
      >
        {formatRupiah(txn.amount)}
      </span>
    </Command.Item>
  );
}
