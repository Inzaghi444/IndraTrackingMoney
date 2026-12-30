import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import { Providers } from '@/components/providers';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

/** Mono untuk nominal, tanggal, dan persen — rata kolom seperti buku kas. */
const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'IndraTrackingMoney — Catat & Pantau Keuangan',
    template: '%s · IndraTrackingMoney',
  },
  description:
    'Catat pengeluaran harian, pantau saldo, dan evaluasi kondisi keuanganmu dalam satu dashboard yang sederhana.',
  applicationName: 'IndraTrackingMoney',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'IndraTracking',
  },
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0b1211' },
    { media: '(prefers-color-scheme: dark)', color: '#0b1211' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${jakarta.variable} ${plexMono.variable} font-sans`}>
        {/* Splash screen — tampil saat initial load, fade out saat app siap */}
        <div
          id="splash"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#0B1211',
            // Pengaman CSS murni: splash selalu memudar sendiri setelah 2.2s
            // walau JS gagal jalan / hydration mismatch mengganti node.
            animation: 'splash-auto-hide 400ms ease-out 2200ms forwards',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <svg
              viewBox="0 0 120 120"
              style={{
                width: '80px',
                height: '80px',
                animation: 'splash-logo-in 800ms cubic-bezier(0.2,0,0,1) both',
              }}
            >
              <rect
                x="20"
                y="80"
                width="16"
                height="20"
                rx="8"
                fill="#1E2A29"
                style={{
                  animation: 'splash-bar 1000ms cubic-bezier(0.2,0,0,1) 200ms both',
                  transformOrigin: 'center bottom',
                }}
              />
              <rect
                x="52"
                y="60"
                width="16"
                height="40"
                rx="8"
                fill="#1E2A29"
                style={{
                  animation: 'splash-bar 1000ms cubic-bezier(0.2,0,0,1) 300ms both',
                  transformOrigin: 'center bottom',
                }}
              />
              <rect
                x="84"
                y="40"
                width="16"
                height="60"
                rx="8"
                fill="#C8F03A"
                style={{
                  animation:
                    'splash-bar 1000ms cubic-bezier(0.2,0,0,1) 400ms both, splash-shimmer 1600ms ease-in-out 1000ms infinite',
                  transformOrigin: 'center bottom',
                }}
              />
              <polyline
                points="28,88 60,68 92,48 108,32"
                fill="none"
                stroke="#34D399"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="100"
                strokeDashoffset="100"
                style={{
                  animation: 'splash-line 800ms ease-out 600ms both',
                }}
              />
              <circle
                cx="108"
                cy="32"
                r="4"
                fill="#34D399"
                opacity="0"
                style={{
                  animation: 'splash-dot 400ms ease-out 1200ms both',
                }}
              />
            </svg>
            <p
              style={{
                marginTop: '16px',
                fontSize: '14px',
                fontWeight: 600,
                letterSpacing: '-0.01em',
                color: '#F3F6F4',
                animation: 'splash-fade-in 600ms ease-out 800ms both',
              }}
            >
              IndraTrackingMoney
            </p>
          </div>
        </div>

        <script
          dangerouslySetInnerHTML={{
            __html: `
(function() {
  function run() {
    var splash = document.getElementById('splash');
    if (!splash) return;
    var hidden = false;
    function hide() {
      if (hidden) return;
      hidden = true;
      splash.style.animation = 'splash-fade-out 400ms ease-out forwards';
      setTimeout(function() {
        if (splash && splash.parentNode) splash.remove();
      }, 400);
    }
    if (document.readyState === 'complete') {
      setTimeout(hide, 800);
    } else {
      window.addEventListener('load', function() { setTimeout(hide, 800); });
    }
    // Fallback: paksa hide maksimal 3 detik walau load event gagal
    setTimeout(hide, 3000);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
`,
          }}
        />

        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
