'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useCallback, useEffect, useState, useTransition } from 'react';
import { Search, X, SlidersHorizontal, CircleX, Hash } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { parseSearch } from '@/lib/search';
import { formatRupiah } from '@/lib/money';

const PRESETS = [
  { value: 'this-month', label: 'Bulan ini' },
  { value: 'last-month', label: 'Bulan lalu' },
  { value: '7d', label: '7 hari' },
  { value: '30d', label: '30 hari' },
  { value: 'all', label: 'Semua' },
] as const;

export function TransactionFilters({
  categories,
  wallets,
  tags = [],
}: {
  categories: { id: string; name: string; type: string; parentName?: string | null }[];
  wallets: { id: string; name: string }[];
  tags?: string[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  // Sinkron dengan URL tanpa effect: bila URL berubah dari luar (command palette,
  // tombol reset), nilai input diturunkan ulang dari searchParams lewat key.
  const urlQuery = searchParams.get('q') ?? '';
  const [searchState, setSearchState] = useState<{ base: string; value: string }>({
    base: urlQuery,
    value: urlQuery,
  });

  // Bila URL berubah dari luar, buang state lokal dan pakai nilai URL.
  const search = searchState.base === urlQuery ? searchState.value : urlQuery;
  function setSearch(value: string) {
    setSearchState({ base: urlQuery, value });
  }

  const setParam = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value === null || value === '') params.delete(key);
      else params.set(key, value);
      // setiap perubahan filter mengembalikan ke halaman 1
      params.delete('page');
      startTransition(() => {
        router.push(`${pathname}?${params.toString()}`, { scroll: false });
      });
    },
    [pathname, router, searchParams],
  );

  // debounce pencarian 300ms
  useEffect(() => {
    const timer = setTimeout(() => {
      if (search !== urlQuery) setParam('q', search || null);
    }, 300);
    return () => clearTimeout(timer);
  }, [search, urlQuery, setParam]);

  const activeType = searchParams.get('type');
  const activeCategory = searchParams.get('category');
  const activeWallet = searchParams.get('wallet');
  const activeTag = searchParams.get('tag');
  const activePreset = searchParams.get('preset') ?? 'this-month';
  const activeQuery = urlQuery;

  // Chip ringkas untuk bagian nominal yang dikenali parser.
  const parsed = parseSearch(activeQuery);
  const amountChips: { label: string; raw: string }[] = [];
  if (parsed.minAmount !== undefined && parsed.maxAmount === parsed.minAmount) {
    amountChips.push({ label: `= ${formatRupiah(parsed.minAmount)}`, raw: String(parsed.minAmount) });
  } else if (parsed.minAmount !== undefined) {
    amountChips.push({ label: `≥ ${formatRupiah(parsed.minAmount)}`, raw: `>${parsed.minAmount}` });
  }
  if (parsed.maxAmount !== undefined && parsed.maxAmount !== parsed.minAmount) {
    amountChips.push({ label: `≤ ${formatRupiah(parsed.maxAmount)}`, raw: `<${parsed.maxAmount}` });
  }

  function removeAmountChip(raw: string) {
    const tokens = activeQuery.split(/\s+/).filter(Boolean);
    const remaining = tokens.filter((t) => !t.includes(raw.replace(/^[<>]/, '')));
    const next = remaining.join(' ').trim();
    setSearch(next);
    setParam('q', next || null);
  }

  const hasFilters =
    !!activeQuery ||
    !!activeType ||
    !!activeCategory ||
    !!activeWallet ||
    !!activeTag ||
    activePreset !== 'this-month';

  function resetAll() {
    setSearch('');
    startTransition(() => router.push(pathname, { scroll: false }));
  }

  return (
    <div className="space-y-3">
      {/* Search + reset */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari deskripsi, kategori, dompet — atau >100rb, <50k"
            className="pl-9"
            aria-label="Cari transaksi"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              aria-label="Hapus pencarian"
            >
              <X className="size-3.5" strokeWidth={1.75} />
            </button>
          )}
        </div>
        {hasFilters && (
          <Button variant="outline" size="icon" onClick={resetAll} aria-label="Reset filter">
            <X className="size-4" strokeWidth={1.75} />
          </Button>
        )}
      </div>

      {/* Chip nominal dari query cerdas */}
      {amountChips.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {amountChips.map((chip) => (
            <button
              key={chip.label}
              onClick={() => removeAmountChip(chip.raw)}
              className="inline-flex items-center gap-1 rounded-md border border-border bg-secondary px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-secondary/70"
              aria-label={`Hapus filter ${chip.label}`}
            >
              Nominal {chip.label}
              <CircleX className="size-3" strokeWidth={1.75} />
            </button>
          ))}
        </div>
      )}

      {/* Chips periode */}
      <div className="flex gap-1.5 overflow-x-auto scrollbar-thin pb-0.5">
        {PRESETS.map((p) => (
          <button
            key={p.value}
            onClick={() => setParam('preset', p.value === 'this-month' ? null : p.value)}
            className={cn(
              'shrink-0 rounded-md border px-2.5 py-1.5 text-xs transition-colors duration-150',
              activePreset === p.value
                ? 'border-border bg-secondary font-medium text-foreground'
                : 'border-transparent text-muted-foreground hover:bg-secondary/60 hover:text-foreground',
            )}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Dropdown filter */}
      <div className="flex flex-wrap gap-2">
        <Select
          value={activeType ?? 'all'}
          onValueChange={(v) => setParam('type', v === 'all' ? null : v)}
        >
          <SelectTrigger size="sm" className="w-auto min-w-[120px] gap-1.5">
            <SlidersHorizontal className="size-3.5 opacity-60" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua tipe</SelectItem>
            <SelectItem value="expense">Pengeluaran</SelectItem>
            <SelectItem value="income">Pemasukan</SelectItem>
            <SelectItem value="transfer">Transfer</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={activeCategory ?? 'all'}
          onValueChange={(v) => setParam('category', v === 'all' ? null : v)}
        >
          <SelectTrigger size="sm" className="w-auto min-w-[130px]">
            <SelectValue placeholder="Kategori" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua kategori</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.parentName ? `${c.parentName} › ${c.name}` : c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {wallets.length > 1 && (
          <Select
            value={activeWallet ?? 'all'}
            onValueChange={(v) => setParam('wallet', v === 'all' ? null : v)}
          >
            <SelectTrigger size="sm" className="w-auto min-w-[110px]">
              <SelectValue placeholder="Dompet" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua dompet</SelectItem>
              {wallets.map((w) => (
                <SelectItem key={w.id} value={w.id}>
                  {w.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {tags.length > 0 && (
          <Select
            value={activeTag ?? 'all'}
            onValueChange={(v) => setParam('tag', v === 'all' ? null : v)}
          >
            <SelectTrigger size="sm" className="w-auto min-w-[110px]">
              <Hash className="size-3.5 opacity-60" strokeWidth={1.75} />
              <SelectValue placeholder="Tag" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua tag</SelectItem>
              {tags.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {isPending && (
        <div className="h-0.5 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full w-1/3 rounded-full bg-primary/60 transition-transform duration-300" />
        </div>
      )}
    </div>
  );
}
