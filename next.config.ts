import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Jangan bocorkan versi framework di response header.
  poweredByHeader: false,

  // Seluruh halaman aplikasi bergantung pada session pengguna (dinamis),
  // jadi prerendering statis tidak memberi manfaat dan justru memaksa
  // Suspense boundary di setiap route. Dimatikan secara eksplisit.
  cacheComponents: false,

  experimental: {
    // Simpan hasil render halaman di cache client (router cache) selama
    // 5 menit. Tanpa ini, halaman dinamis selalu di-fetch ulang setiap
    // navigasi sehingga skeleton muncul terus. Server action / revalidatePath
    // tetap otomatis membuang cache ini setelah data berubah.
    staleTimes: {
      dynamic: 300,
      static: 300,
    },
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=()',
          },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
        ],
      },
    ];
  },

  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
