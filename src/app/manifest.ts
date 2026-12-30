import type { MetadataRoute } from 'next';

/**
 * Web App Manifest — membuat IndraTrackingMoney bisa di-install
 * sebagai aplikasi di Android/Desktop (Chrome: "Install app")
 * dan iOS (Safari: "Add to Home Screen").
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'IndraTrackingMoney — Catat & Pantau Keuangan',
    short_name: 'IndraTracking',
    description:
      'Catat pengeluaran harian, pantau saldo, dan evaluasi kondisi keuanganmu dalam satu dashboard yang sederhana.',
    start_url: '/dashboard',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    lang: 'id',
    dir: 'ltr',
    background_color: '#0b1211',
    theme_color: '#0b1211',
    categories: ['finance', 'productivity'],
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512-maskable.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    shortcuts: [
      {
        name: 'Catat transaksi',
        short_name: 'Catat',
        description: 'Tambah pemasukan atau pengeluaran baru',
        url: '/transactions',
        icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }],
      },
      {
        name: 'Laporan',
        short_name: 'Laporan',
        description: 'Lihat laporan keuangan',
        url: '/reports',
        icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }],
      },
    ],
  };
}
