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
          background: '#0b1211',
          color: '#f3f6f4',
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
          padding: '24px',
        }}
      >
        <main style={{ maxWidth: '420px', textAlign: 'center' }}>
          <h1 style={{ fontSize: 18, fontWeight: 600, margin: '0 0 8px' }}>
            Aplikasi gagal dimuat
          </h1>
          <p style={{ fontSize: 14, lineHeight: 1.6, color: '#8b9a97', margin: '0 0 20px' }}>
            Terjadi kesalahan tak terduga. Coba muat ulang halaman. Kalau masalah berlanjut,
            periksa konfigurasi database dan environment.
          </p>
          {error.message && (
            <p
              style={{
                fontSize: 11,
                lineHeight: 1.5,
                color: '#b07e7e',
                background: '#1a1515',
                padding: '8px 10px',
                borderRadius: 6,
                fontFamily: 'ui-monospace, monospace',
                margin: '0 0 20px',
                textAlign: 'left',
                wordBreak: 'break-word',
              }}
            >
              {error.message}
            </p>
          )}
          <button
            onClick={reset}
            style={{
              background: '#c8f03a',
              color: '#0b1211',
              border: 0,
              borderRadius: 9999,
              padding: '12px 18px',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Coba lagi
          </button>
          {error.digest && (
            <p style={{ marginTop: 16, fontSize: 11, color: '#8b9a97' }}>
              Kode kesalahan: {error.digest}
            </p>
          )}
        </main>
      </body>
    </html>
  );
}
