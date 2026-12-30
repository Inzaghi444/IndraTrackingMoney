'use client';

/**
 * Success moment (Fase 2): lingkaran lime + centang digambar bertahap.
 * Dipasang di dialog quick-add saat transaksi berhasil disimpan,
 * bukan toast — karena ini momen "selesai" yang perlu terasa.
 */
export function SuccessCheck({ label = 'Tersimpan' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-6">
      <div className="animate-check-pop flex size-12 items-center justify-center rounded-full bg-primary/15">
        <svg
          viewBox="0 0 32 32"
          className="size-7 text-primary"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M8 16.5l5.2 5.2L24 10.8" className="animate-check-draw" />
        </svg>
      </div>
      <p className="text-sm font-semibold">{label}</p>
    </div>
  );
}
