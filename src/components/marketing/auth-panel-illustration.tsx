import { cn } from '@/lib/utils';

/**
 * Ilustrasi panel sampul auth (Fase 3): buku kas bergaris + koin,
 * garisnya digambar bertahap di atas panel lime. Pure SVG + CSS.
 */
export function AuthPanelIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 180"
      className={cn('w-full max-w-sm', className)}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {/* Buku kas: halaman dengan sudut membulat */}
      <g className="animate-float-gentle">
        <path
          d="M56 26h146a10 10 0 0110 10v104a10 10 0 01-10 10H56a10 10 0 01-10-10V36a10 10 0 0110-10z"
          className="hero-draw stroke-current"
          strokeWidth={1.7}
          style={{ '--draw-length': 560 } as React.CSSProperties}
        />
        {/* Baris catatan */}
        <path
          d="M72 56h104M72 78h84M72 100h96M72 122h66"
          className="hero-draw stroke-current"
          strokeWidth={1.6}
          style={{ '--draw-length': 260, '--draw-delay': '0.5s' } as React.CSSProperties}
        />
      </g>

      {/* Koin Rp di kanan atas, sedikit menonjol keluar buku */}
      <g className="animate-float-gentle" style={{ animationDelay: '0.7s' }}>
        <circle
          cx="230"
          cy="42"
          r="22"
          className="hero-draw fill-primary-foreground/15 stroke-current"
          strokeWidth={1.8}
          style={{ '--draw-length': 140, '--draw-delay': '0.35s' } as React.CSSProperties}
        />
        <text
          x="230"
          y="48"
          textAnchor="middle"
          className="fill-current text-[16px] font-semibold"
          stroke="none"
        >
          Rp
        </text>
      </g>

      {/* Garis naik di kanan bawah */}
      <g className="animate-float-gentle" style={{ animationDelay: '1.1s' }}>
        <path
          d="M204 146l14-14 12 8 16-18"
          className="hero-draw stroke-current"
          strokeWidth={1.9}
          style={{ '--draw-length': 86, '--draw-delay': '0.85s' } as React.CSSProperties}
        />
        <circle cx="246" cy="122" r="3.2" className="fill-current" />
      </g>
    </svg>
  );
}
