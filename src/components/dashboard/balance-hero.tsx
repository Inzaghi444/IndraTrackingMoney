'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { formatRupiah } from '@/lib/money';

/**
 * Hero saldo di dashboard (DESIGN.md): kartu permukaan dengan
 * angka terbesar di layar, badge delta lime di bawahnya.
 * Angka memakai tabular-nums supaya kolom rupiah tetap rata.
 * Count-up singkat (~420ms) saat angka berubah; langsung jadi kalau
 * pengguna memilih prefers-reduced-motion.
 */
export function BalanceHero({
  balance,
  delta,
  periodLabel,
  className,
}: {
  balance: number;
  delta: number | null;
  periodLabel: string;
  className?: string;
}) {
  const [displayBalance, setDisplayBalance] = useState(balance);
  const fromRef = useRef(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fromRef.current = balance;
      const id = requestAnimationFrame(() => setDisplayBalance(balance));
      return () => cancelAnimationFrame(id);
    }

    const from = fromRef.current;
    const duration = 420;
    const startTime = performance.now();
    let raf = 0;

    function step(now: number) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      const next = Math.round(from + (balance - from) * eased);
      fromRef.current = next;
      setDisplayBalance(next);
      if (progress < 1) raf = requestAnimationFrame(step);
    }

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [balance]);

  return (
    <section
      className={cn(
        'flex flex-col gap-3 rounded-xl border border-border bg-card p-5',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">Total saldo</p>
        <span className="tabular rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium">
          {periodLabel}
        </span>
      </div>

      <p className="tabular text-[clamp(1.75rem,8vw,2.25rem)] leading-none font-semibold tracking-[-0.02em] break-words [overflow-wrap:anywhere]">
        {formatRupiah(displayBalance)}
      </p>

      {delta !== null && (
        <div className="flex animate-pop-in flex-wrap items-center gap-2">
          <span
            className={cn(
              'tabular inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold',
              delta >= 0
                ? 'bg-primary text-primary-foreground'
                : 'bg-expense/15 text-expense',
            )}
          >
            {delta >= 0 ? '+' : '−'}
            {Math.abs(Math.round(delta * 10) / 10).toLocaleString('id-ID')}%
          </span>
          <span className="text-[11px] text-muted-foreground">dibanding bulan lalu</span>
        </div>
      )}
    </section>
  );
}
