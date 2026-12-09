'use client';

import { Check } from 'lucide-react';
import { CategoryIcon } from '@/components/shared/category-icon';
import { cn } from '@/lib/utils';

export type CategoryOption = {
  id: string;
  name: string;
  label: string;
  color: string;
  icon: string;
  type: 'income' | 'expense';
  parentName: string | null;
};

/**
 * Pemilih kategori: daftar sel dua kolom, bukan kumpulan pill.
 * Sub-kategori muncul sebagai baris menjorok di bawah induknya.
 */
export function CategoryPicker({
  options,
  value,
  onChange,
  invalid,
}: {
  options: CategoryOption[];
  value: string | null;
  onChange: (id: string) => void;
  invalid?: boolean;
}) {
  const parents = options.filter((o) => !o.parentName);

  if (parents.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">
        Belum ada kategori. Tambahkan dulu di halaman Kategori.
      </p>
    );
  }

  return (
    <div className={cn('space-y-1.5', invalid && 'rounded-lg ring-2 ring-destructive/30')}>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {parents.map((parent) => {
          const children = options.filter((o) => o.parentName === parent.name);
          const childActive = children.some((c) => c.id === value);
          const active = value === parent.id;

          return (
            <button
              key={parent.id}
              type="button"
              onClick={() => onChange(parent.id)}
              aria-pressed={active || childActive}
              className={cn(
                'flex h-11 min-w-0 items-center gap-2 rounded-md border px-2.5 text-left',
                'transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
                active || childActive
                  ? 'border-border bg-secondary'
                  : 'border-border bg-card hover:bg-secondary/50',
              )}
            >
              <CategoryIcon icon={parent.icon} size="sm" />
              <span className="min-w-0 flex-1 truncate text-[13px]">{parent.name}</span>
              {active && <Check className="size-3.5 shrink-0" strokeWidth={1.75} />}
            </button>
          );
        })}
      </div>

      {/* Sub-kategori hanya muncul setelah induknya dipilih */}
      {parents.map((parent) => {
        const children = options.filter((o) => o.parentName === parent.name);
        const childActive = children.some((c) => c.id === value);
        if (!childActive || children.length === 0) return null;

        return (
          <div key={parent.id} className="ml-3 border-l border-border pl-2.5">
            <div className="flex flex-wrap gap-1.5 py-1">
              {children.map((child) => (
                <button
                  key={child.id}
                  type="button"
                  onClick={() => onChange(child.id)}
                  aria-pressed={value === child.id}
                  className={cn(
                    'inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs transition-colors duration-150',
                    value === child.id
                      ? 'border-border bg-secondary font-medium text-foreground'
                      : 'border-transparent text-muted-foreground hover:bg-secondary/50 hover:text-foreground',
                  )}
                >
                  {child.name}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
