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
          background: '#ece5d8',
          color: '#161a17',
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
          padding: '24px',
        }}
      >
        <main style={{ maxWidth: '420px', textAlign: 'center' }}>
          <h1 style={{ fontSize: 18, fontWeight: 500, margin: '0 0 8px' }}>
            Aplikasi gagal dimuat
          </h1>
          <p style={{ fontSize: 14, lineHeight: 1.6, color: '#5c635d', margin: '0 0 20px' }}>
            Terjadi kesalahan tak terduga. Coba muat ulang halaman. Kalau masalah berlanjut,
            periksa konfigurasi database dan environment.
          </p>
          <button
            onClick={reset}
            style={{
              background: '#143d2b',
              color: '#faf8f4',
              border: 0,
              borderRadius: 12,
              padding: '12px 18px',
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            Coba lagi
          </button>
          {error.digest && (
            <p style={{ marginTop: 16, fontSize: 11, color: '#5c635d' }}>
              Kode kesalahan: {error.digest}
            </p>
          )}
        </main>
      </body>
    </html>
  );
}
