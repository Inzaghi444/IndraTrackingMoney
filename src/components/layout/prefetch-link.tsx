'use client';

import Link from 'next/link';
import { useEffect, useState, type ComponentProps } from 'react';

type PrefetchLinkProps = Omit<ComponentProps<typeof Link>, 'prefetch'> & {
  /**
   * Prefetch penuh setelah browser idle, meski kursor belum menyentuh link.
   * Dimatikan kalau link berada di dalam menu/dropdown yang jarang dipakai.
   * @default true
   */
  eager?: boolean;
};

/**
 * Link navigasi dengan prefetch agresif supaya perpindahan halaman terasa instan.
 *
 * Halaman di aplikasi ini dinamis (butuh session), jadi perilaku default Next.js
 * hanya mem-prefetch sampai skeleton. `prefetch={true}` meminta payload halaman
 * penuh. Prefetch dijadwalkan saat browser idle agar tidak berebut bandwidth
 * dengan render halaman yang sedang dibuka. Hover/touch/focus tetap langsung
 * memicu prefetch. Prefetch hanya aktif di production.
 */
export function PrefetchLink({
  eager = true,
  onMouseEnter,
  onTouchStart,
  onFocus,
  ...props
}: PrefetchLinkProps) {
  const [intent, setIntent] = useState(false);
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    if (!eager) return;

    let idleId: number | undefined;
    let timeout: ReturnType<typeof setTimeout> | undefined;

    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(() => setIdle(true), { timeout: 4000 });
    } else {
      timeout = setTimeout(() => setIdle(true), 3000);
    }

    return () => {
      if (idleId !== undefined && 'cancelIdleCallback' in window) {
        window.cancelIdleCallback(idleId);
      }
      if (timeout !== undefined) clearTimeout(timeout);
    };
  }, [eager]);

  return (
    <Link
      {...props}
      prefetch={intent || idle}
      onMouseEnter={(event) => {
        setIntent(true);
        onMouseEnter?.(event);
      }}
      onTouchStart={(event) => {
        setIntent(true);
        onTouchStart?.(event);
      }}
      onFocus={(event) => {
        setIntent(true);
        onFocus?.(event);
      }}
    />
  );
}
