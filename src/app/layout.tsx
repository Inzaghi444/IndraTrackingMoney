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
        {/* Keyframes splash di-inline agar animasi langsung jalan saat HTML
            pertama kali diparse — tanpa menunggu file CSS eksternal selesai
            diunduh (di HP dengan koneksi lambat, logo sempat tampil statis). */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
@keyframes splash-fade-out{to{opacity:0;visibility:hidden;pointer-events:none}}
@keyframes splash-auto-hide{to{opacity:0;visibility:hidden;pointer-events:none}}
@keyframes splash-logo-in{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:scale(1)}}
@keyframes splash-bar{from{transform:scaleY(0);opacity:0}to{transform:scaleY(1);opacity:1}}
@keyframes splash-line{to{stroke-dashoffset:0}}
@keyframes splash-dot{to{opacity:1}}
@keyframes splash-fade-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
@keyframes splash-shimmer{0%,100%{opacity:1}50%{opacity:.65}}
@keyframes splash-3d-tilt{from{transform:perspective(600px) rotateY(-18deg) rotateX(6deg)}to{transform:perspective(600px) rotateY(0) rotateX(0)}}
@keyframes splash-glow-pulse{0%,100%{opacity:.4;transform:scale(1)}50%{opacity:.7;transform:scale(1.15)}}
@keyframes splash-particle-float{0%{opacity:0;transform:translateY(0) translateX(0)}20%{opacity:.7}100%{opacity:0;transform:translateY(-60px) translateX(var(--drift-x,0))}}
@keyframes splash-dot-pulse{0%,80%,100%{opacity:.3;transform:scale(1)}40%{opacity:1;transform:scale(1.2)}}
@media (prefers-reduced-motion:reduce){
  #splash,#splash *{animation-duration:.01ms !important;animation-iteration-count:1 !important}
}
`,
          }}
        />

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
            overflow: 'hidden',
            animation: 'splash-auto-hide 350ms ease-out 1000ms forwards',
          }}
          suppressHydrationWarning
        >
          {/* Glow radial lime di belakang logo */}
          <div
            aria-hidden
            style={{
              position: 'absolute',
              width: '280px',
              height: '280px',
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(200,240,58,0.22) 0%, rgba(200,240,58,0.06) 40%, transparent 70%)',
              animation: 'splash-glow-pulse 2800ms ease-in-out infinite',
              pointerEvents: 'none',
            }}
          />

          {/* Partikel lime/emerald melayang naik */}
          {[
            { x: '28%', y: '58%', size: '5px', color: '#C8F03A', delay: '0ms', dur: '2400ms', drift: '8px' },
            { x: '68%', y: '54%', size: '4px', color: '#34D399', delay: '400ms', dur: '2800ms', drift: '-10px' },
            { x: '38%', y: '46%', size: '3px', color: '#C8F03A', delay: '900ms', dur: '2600ms', drift: '6px' },
            { x: '74%', y: '64%', size: '3px', color: '#34D399', delay: '1400ms', dur: '3000ms', drift: '-6px' },
            { x: '22%', y: '40%', size: '4px', color: '#C8F03A', delay: '600ms', dur: '3200ms', drift: '12px' },
          ].map((p, i) => (
            <span
              key={i}
              aria-hidden
              style={{
                position: 'absolute',
                left: p.x,
                top: p.y,
                width: p.size,
                height: p.size,
                borderRadius: '50%',
                backgroundColor: p.color,
                opacity: 0,
                '--drift-x': p.drift,
                animation: `splash-particle-float ${p.dur} ease-out ${p.delay} infinite`,
                pointerEvents: 'none',
              } as React.CSSProperties}
            />
          ))}

          <div
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            {/* Logo dengan 3D tilt masuk */}
            <div
              style={{
                perspective: '600px',
                animation: 'splash-3d-tilt 900ms cubic-bezier(0.2,0,0,1) both',
              }}
            >
              <svg
                viewBox="0 0 120 120"
                style={{
                  width: '88px',
                  height: '88px',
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
                {/* Shimmer sweep di atas bar lime */}
                <rect
                  x="84"
                  y="40"
                  width="16"
                  height="60"
                  rx="8"
                  fill="url(#splash-sweep)"
                  opacity="0.5"
                  style={{
                    animation: 'splash-bar 1000ms cubic-bezier(0.2,0,0,1) 400ms both',
                    transformOrigin: 'center bottom',
                  }}
                />
                <defs>
                  <linearGradient id="splash-sweep" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#fff" stopOpacity="0" />
                    <stop offset="50%" stopColor="#fff" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#fff" stopOpacity="0" />
                  </linearGradient>
                </defs>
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
            </div>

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

            {/* Loading dots */}
            <div
              aria-hidden
              style={{
                display: 'flex',
                gap: '6px',
                marginTop: '14px',
              }}
            >
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    backgroundColor: '#C8F03A',
                    opacity: 0.3,
                    animation: `splash-dot-pulse 1400ms ease-in-out ${i * 200}ms infinite`,
                  }}
                />
              ))}
            </div>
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
      // JANGAN remove() node — React masih memilikinya di tree (splash
      // dirender oleh RootLayout). Hapus manual = removeChild crash saat
      // hydration. Cukup sembunyikan setelah fade selesai.
      setTimeout(function() {
        if (splash) splash.style.display = 'none';
      }, 450);
    }
    if (document.readyState === 'complete') {
      setTimeout(hide, 300);
    } else {
      window.addEventListener('load', function() { setTimeout(hide, 300); });
    }
    // Fallback: paksa hide maksimal 1.4 detik walau load event gagal
    setTimeout(hide, 1400);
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
