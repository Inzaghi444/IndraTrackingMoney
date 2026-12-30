'use client';

import { useEffect } from 'react';

/**
 * Daftarkan service worker /sw.js sekali per sesi browser.
 * Dibutuhkan untuk push notification dan syarat installability PWA.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!('serviceWorker' in navigator)) return;

    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.warn('[sw] gagal mendaftarkan service worker:', error);
    });
  }, []);

  return null;
}
