import { cn } from '@/lib/utils';

/**
 * Ilustrasi hero landing (Fase 3): buku kas + koin + grafik naik,
 * garisnya digambar bertahap lalu mengapung pelan. Pure SVG + CSS.
 */
export function HeroIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 220"
      className={cn('w-full max-w-md', className)}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {/* Kartu buku kas utama */}
      <g className="animate-float-gentle">
        <rect
          x="76"
          y="44"
          width="176"
          height="124"
          rx="16"
          className="hero-draw fill-card stroke-[var(--muted-foreground)]"
          strokeWidth={1.4}
          style={{ '--draw-length': 620 } as React.CSSProperties}
        />
        {/* Badge delta lime (aksen) */}
        <rect x="98" y="60" width="44" height="11" rx="5.5" className="fill-primary" />
        {/* Baris-baris transaksi */}
        <path
          d="M98 88h116M98 108h86M98 128h104M98 148h68"
          className="hero-draw stroke-[var(--muted-foreground)]"
          strokeWidth={1.6}
          style={{ '--draw-length': 240, '--draw-delay': '0.5s' } as React.CSSProperties}
        />
      </g>

      {/* Koin Rp di kiri atas */}
      <g className="animate-float-gentle" style={{ animationDelay: '0.8s' }}>
        <circle
          cx="42"
          cy="66"
          r="21"
          className="hero-draw fill-primary/15 stroke-primary"
          strokeWidth={1.8}
          style={{ '--draw-length': 135, '--draw-delay': '0.3s' } as React.CSSProperties}
        />
        <text
          x="42"
          y="72"
          textAnchor="middle"
          className="fill-primary text-[16px] font-semibold"
          stroke="none"
        >
          Rp
        </text>
      </g>

      {/* Grafik naik di kanan bawah (emerald = pemasukan) */}
      <g className="animate-float-gentle" style={{ animationDelay: '1.4s' }}>
        <path
          d="M250 162l13-15 13 8 17-20"
          className="hero-draw stroke-income"
          strokeWidth={2}
          style={{ '--draw-length': 88, '--draw-delay': '0.7s' } as React.CSSProperties}
        />
        <circle cx="293" cy="135" r="3.5" className="fill-income" />
      </g>

      {/* Kilau kecil (aksen hidup, tanpa arti khusus) */}
      <g className="animate-pulse-soft stroke-primary" strokeWidth={1.6}>
        <path d="M20 118h9M24.5 113.5v9" />
        <path d="M286 70h8M290 66v8" />
      </g>
    </svg>
  );
}
