'use client';

import { useEffect, useState } from 'react';

import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

/**
 * Progress bar yang mengisi dari 0 ke nilai target saat pertama mount
 * (Fase 2 — "bar anggaran mengisi"). Warna berubah saat mendekati/lewat batas
 * ditangani lewat prop indicatorClassName dari pemanggil.
 */
export function GrowProgress({
  value,
  indicatorClassName,
  delay = 0,
  className,
}: {
  /** 0–100 */
  value: number;
  indicatorClassName?: string;
  /** delay ms sebelum bar mulai mengisi (untuk stagger) */
  delay?: number;
  className?: string;
}) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      const id = requestAnimationFrame(() => setCurrent(value));
      return () => cancelAnimationFrame(id);
    }

    let raf = 0;
    const start = performance.now() + delay;
    const duration = 480;

    function step(now: number) {
      const progress = Math.min(Math.max((now - start) / duration, 0), 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(value * eased);
      if (progress < 1) raf = requestAnimationFrame(step);
    }

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, delay]);

  return (
    <Progress
      value={Math.min(current, 100)}
      indicatorClassName={cn('transition-transform duration-0', indicatorClassName)}
      className={className}
    />
  );
}
