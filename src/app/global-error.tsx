'use client';

import { useEffect } from 'react';

/**
 * Fallback terakhir kalau root layout sendiri gagal dirender.
 * Karena root layout digantikan, file ini wajib menyertakan <html> & <body>.
 * Styling dibuat inline agar tidak bergantung pada CSS yang mungkin gagal dimuat.
 */
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const message = error instanceof Error ? error.message : '';
  const msg = message.toLowerCase();
  const isDatabaseError =
    msg.includes('timeout') ||
    msg.includes('connection') ||
    msg.includes('prisma') ||
    msg.includes('database');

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
            {isDatabaseError
              ? 'Koneksi ke database gagal atau terlalu lambat. Ini biasa terjadi saat cold start (pertama dibuka setelah lama tidak aktif). Coba lagi — data kamu tetap aman.'
              : 'Terjadi kesalahan tak terduga. Coba muat ulang halaman. Kalau masalah berlanjut, periksa konfigurasi database dan environment.'}
          </p>
          {message && (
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
              {message}
            </p>
          )}
          <button
            onClick={retry}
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
        </main>
      </body>
    </html>
  );
}
