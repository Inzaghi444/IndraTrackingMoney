import Link from 'next/link';
import { Plus, ArrowLeftRight, Target, PieChart } from 'lucide-react';

const ACTIONS = [
  { href: '/transactions?new=1', label: 'Catat', icon: Plus, primary: true },
  { href: '/transactions?new=transfer', label: 'Transfer', icon: ArrowLeftRight, primary: false },
  { href: '/budgets', label: 'Anggaran', icon: Target, primary: false },
  { href: '/reports', label: 'Laporan', icon: PieChart, primary: false },
] as const;

/**
 * Empat tombol aksi cepat sama lebar (DESIGN.md):
 * aksi utama berbentuk pill lime, sisanya kartu permukaan.
 */
export function QuickActions() {
  return (
    <nav aria-label="Aksi cepat" className="grid grid-cols-4 gap-2">
      {ACTIONS.map(({ href, label, icon: Icon, primary }) => (
        <Link
          key={href}
          href={href}
          className={
            primary
              ? 'flex flex-col items-center gap-1.5 rounded-xl bg-primary px-1 py-3 text-center text-[11px] font-semibold text-primary-foreground transition-colors active:scale-[0.98]'
              : 'flex flex-col items-center gap-1.5 rounded-xl border border-border bg-card px-1 py-3 text-center text-[11px] font-medium transition-colors hover:bg-secondary active:scale-[0.98]'
          }
        >
          <span
            className={
              primary
                ? 'flex size-9 items-center justify-center rounded-full bg-primary-foreground/15'
                : 'flex size-9 items-center justify-center rounded-full bg-secondary'
            }
          >
            <Icon className="size-4" strokeWidth={1.75} />
          </span>
          {label}
        </Link>
      ))}
    </nav>
  );
}
