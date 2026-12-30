import { cn } from '@/lib/utils';

/**
 * Ilustrasi empty state (Fase 2): garis digambar bertahap lalu mengapung
 * pelan. Murni SVG + CSS (tanpa Lottie/Rive) supaya bundle tetap kecil.
 * `kind` memilih motif yang sesuai konteks halaman.
 */
export function EmptyIllustration({
  kind = 'receipt',
  className,
}: {
  kind?: 'receipt' | 'chart' | 'budget' | 'search';
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 96 72"
      className={cn('empty-float size-20 text-muted-foreground', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {kind === 'receipt' && (
        <>
          <path
            d="M32 12h32a4 4 0 014 4v40l-5-3-5 3-5-3-5 3-5-3-5 3-5-3V16a4 4 0 014-4z"
            className="empty-draw"
            style={{ '--draw-length': 160 } as React.CSSProperties}
          />
          <path
            d="M42 26h12M42 34h12M42 42h7"
            className="empty-draw"
            style={{ '--draw-length': 40, animationDelay: '0.35s' } as React.CSSProperties}
          />
          <path
            d="M16 24h8M16 36h8M72 30h8M72 42h8"
            className="empty-draw"
            style={{ '--draw-length': 16, animationDelay: '0.5s' } as React.CSSProperties}
            opacity={0.5}
          />
        </>
      )}

      {kind === 'chart' && (
        <>
          <path
            d="M16 56h64"
            className="empty-draw"
            style={{ '--draw-length': 70 } as React.CSSProperties}
          />
          <path
            d="M28 56V38M44 56V26M60 56V44M76 56V32"
            className="empty-draw"
            style={{ '--draw-length': 80, animationDelay: '0.2s' } as React.CSSProperties}
          />
          <path
            d="M24 30l14-12 14 8 18-14"
            className="empty-draw"
            style={{ '--draw-length': 100, animationDelay: '0.4s' } as React.CSSProperties}
          />
        </>
      )}

      {kind === 'budget' && (
        <>
          <circle
            cx="48"
            cy="36"
            r="20"
            className="empty-draw"
            style={{ '--draw-length': 130 } as React.CSSProperties}
          />
          <path
            d="M48 16v20l14 10"
            className="empty-draw"
            style={{ '--draw-length': 50, animationDelay: '0.35s' } as React.CSSProperties}
          />
        </>
      )}

      {kind === 'search' && (
        <>
          <circle
            cx="42"
            cy="32"
            r="16"
            className="empty-draw"
            style={{ '--draw-length': 105 } as React.CSSProperties}
          />
          <path
            d="M54 44l14 14"
            className="empty-draw"
            style={{ '--draw-length': 30, animationDelay: '0.35s' } as React.CSSProperties}
          />
        </>
      )}
    </svg>
  );
}
