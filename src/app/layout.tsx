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
        {/* Splash screen Canvas 2D — inline script jalan langsung saat HTML
            diparse, tidak tunggu React hydrate atau CSS eksternal. */}
        <div
          id="splash"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            backgroundColor: '#0B1211',
          }}
          suppressHydrationWarning
        >
          <canvas
            id="splash-canvas"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              display: 'block',
            }}
          />
        </div>

        <script
          dangerouslySetInnerHTML={{
            __html: `
(function() {
  var c = document.getElementById('splash-canvas');
  if (!c) return;
  var ctx = c.getContext('2d', { alpha: false });
  if (!ctx) return;

  var w = window.innerWidth, h = window.innerHeight;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = w * dpr; c.height = h * dpr;
  ctx.scale(dpr, dpr);

  var cx = w / 2, cy = h / 2;
  var BG = '#0B1211', LIME = '#C8F03A', EMERALD = '#34D399', MUTED = '#1E2A29';
  var start = Date.now();
  var particles = [];
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var running = true;

  for (var i = 0; i < 5; i++) {
    particles.push({
      x: cx + (Math.random() - 0.5) * 160,
      y: cy + 80 + Math.random() * 40,
      vx: (Math.random() - 0.5) * 0.4,
      vy: -0.8 - Math.random() * 0.6,
      size: 3 + Math.random() * 2,
      color: Math.random() > 0.5 ? LIME : EMERALD,
      life: 0.4 + Math.random() * 0.6
    });
  }

  function ease(t) { return 1 - Math.pow(1 - t, 3); }

  function draw() {
    if (!running) return;
    var now = Date.now(), elapsed = now - start, t = Math.min(elapsed / 1000, 2.0);

    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);

    // Glow
    var glowOp = Math.min(t * 2, 1) * (0.3 + 0.15 * Math.sin(elapsed / 1400));
    var glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 140);
    glow.addColorStop(0, 'rgba(200,240,58,' + (glowOp * 0.22) + ')');
    glow.addColorStop(0.4, 'rgba(200,240,58,' + (glowOp * 0.06) + ')');
    glow.addColorStop(0.7, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 140, cy - 140, 280, 280);

    // 3 bars (lebih lambat naik)
    var bars = [
      { x: cx - 40, h: 20, color: MUTED, delay: 0.2 },
      { x: cx - 8, h: 40, color: MUTED, delay: 0.35 },
      { x: cx + 24, h: 60, color: LIME, delay: 0.5 }
    ];
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i];
      var bt = Math.max(0, Math.min((t - b.delay) / 0.7, 1));
      var bh = b.h * ease(bt);
      var op = reduced ? 1 : Math.min(bt * 3, 1);
      ctx.fillStyle = b.color;
      ctx.globalAlpha = op;
      ctx.beginPath();
      ctx.roundRect(b.x, cy + 30 - bh, 16, bh, 8);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Shimmer bar lime (mulai lebih telat)
    if (t > 0.9) {
      var shimT = ((elapsed - 900) % 1600) / 1600;
      var shimX = bars[2].x + 16 * shimT;
      var shim = ctx.createLinearGradient(shimX - 10, 0, shimX + 10, 0);
      shim.addColorStop(0, 'rgba(255,255,255,0)');
      shim.addColorStop(0.5, 'rgba(255,255,255,0.4)');
      shim.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = shim;
      ctx.globalAlpha = 0.6;
      ctx.fillRect(bars[2].x, cy + 30 - bars[2].h, 16, bars[2].h);
      ctx.globalAlpha = 1;
    }

    // Trend line (lebih lambat digambar)
    var lineT = Math.max(0, Math.min((t - 0.6) / 0.6, 1));
    if (lineT > 0) {
      var pts = [[cx-36,cy+18],[cx-4,cy-2],[cx+28,cy-22],[cx+44,cy-38]];
      var seg = lineT * 3;
      ctx.strokeStyle = EMERALD;
      ctx.lineWidth = 3;
      ctx.globalAlpha = Math.min(lineT * 2, 1);
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length && i <= seg; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
      ctx.globalAlpha = 1;
      if (lineT >= 0.99) {
        ctx.fillStyle = EMERALD;
        ctx.beginPath();
        ctx.arc(pts[3][0], pts[3][1], 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Particles
    if (!reduced) {
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        var pt = Math.max(0, Math.min((t - p.life * 0.4) / 2.4, 1));
        if (pt <= 0) continue;
        p.x += p.vx; p.y += p.vy;
        var pOp = pt < 0.2 ? pt * 3.5 : pt > 0.8 ? (1 - pt) * 5 : 0.7;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = pOp;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    // Brand text (delay lebih lama)
    var textT = Math.max(0, Math.min((t - 0.8) / 0.5, 1));
    if (textT > 0) {
      ctx.fillStyle = '#F3F6F4';
      ctx.font = '600 14px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.globalAlpha = textT;
      ctx.fillText('IndraTrackingMoney', cx, cy + 66);
      ctx.globalAlpha = 1;
    }

    // Loading dots
    var dotY = cy + 86;
    for (var i = 0; i < 3; i++) {
      var dotPh = ((elapsed + i * 400) % 1200) / 1200;
      var dotSc = dotPh < 0.4 ? 1 + 0.2 * Math.sin(dotPh * Math.PI * 2.5) : 1;
      var dotOp = dotPh < 0.4 ? 0.5 + 0.5 * Math.sin(dotPh * Math.PI * 2.5) : 0.3;
      ctx.fillStyle = LIME;
      ctx.globalAlpha = dotOp;
      ctx.beginPath();
      ctx.arc(cx - 12 + i * 12, dotY, 3 * dotSc, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    rafId = requestAnimationFrame(draw);
  }
  var rafId = requestAnimationFrame(draw);
  
  // Stop loop saat splash di-hide (dipanggil dari script berikutnya)
  window.__stopSplash = function() { running = false; cancelAnimationFrame(rafId); };
})();
`,
          }}
        />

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
      if (window.__stopSplash) window.__stopSplash();
      splash.style.transition = 'opacity 350ms ease-out';
      splash.style.opacity = '0';
      // JANGAN remove() node — React masih memilikinya di tree.
      // Cukup display:none setelah fade selesai.
      setTimeout(function() {
        if (splash) splash.style.display = 'none';
      }, 380);
    }
    var started = Date.now();
    function scheduleHide() {
      // Minimal tampil ~2 detik supaya animasi selesai penuh sebelum fade
      var wait = Math.max(0, 1900 - (Date.now() - started));
      setTimeout(hide, wait + 150);
    }
    if (document.readyState === 'complete') {
      scheduleHide();
    } else {
      window.addEventListener('load', scheduleHide);
    }
    // Fallback: paksa hide maksimal 2.6 detik walau load event gagal
    setTimeout(hide, 2600);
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
