'use client';

import { useEffect } from 'react';

/**
 * Fallback terakhir kalau root layout sendiri gagal dirender.
 * Karena root layout digantikan, file ini wajib menyertakan <html> & <body>.
 * Styling dibuat inline agar tidak bergantung pada CSS yang mungkin gagal dimuat.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="id">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f8fafc',
          color: '#0f172a',
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
          padding: '24px',
        }}
      >
        <main style={{ maxWidth: '420px', textAlign: 'center' }}>
          <div
            style={{
              width: 48,
              height: 48,
              margin: '0 auto 16px',
              borderRadius: '9999px',
              background: '#fee2e2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 22,
            }}
            aria-hidden
          >
            !
          </div>
          <h1 style={{ fontSize: 18, fontWeight: 600, margin: '0 0 8px' }}>
            Aplikasi gagal dimuat
          </h1>
          <p style={{ fontSize: 14, lineHeight: 1.6, color: '#475569', margin: '0 0 20px' }}>
            Terjadi kesalahan tak terduga. Coba muat ulang halaman. Kalau masalah berlanjut,
            periksa konfigurasi database dan environment.
          </p>
          <button
            onClick={reset}
            style={{
              background: '#0F766E',
              color: '#fff',
              border: 0,
              borderRadius: 10,
              padding: '11px 18px',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Coba lagi
          </button>
          {error.digest && (
            <p style={{ marginTop: 16, fontSize: 11, color: '#94a3b8' }}>
              Kode kesalahan: {error.digest}
            </p>
          )}
        </main>
      </body>
    </html>
  );
}
