import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * Kerangka halaman generik untuk loading.tsx.
 * Sengaja netral agar cocok dipakai semua route di group (app):
 * judul + ringkasan + daftar.
 */
export function PageSkeleton({
  cards = 2,
  rows = 5,
}: {
  cards?: number;
  rows?: number;
}) {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Memuat halaman">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-5 w-36 sm:w-44" />
          <Skeleton className="h-3 w-52 max-w-full" />
        </div>
        <Skeleton className="h-9 w-24 shrink-0 rounded-lg" />
      </div>

      {cards > 0 && (
        <div
          className={
            cards > 2
              ? 'grid grid-cols-1 gap-3 sm:grid-cols-3'
              : cards > 1
                ? 'grid grid-cols-2 gap-3'
                : ''
          }
        >
          {Array.from({ length: cards }).map((_, i) => (
            <Card key={i} className="px-4 py-3">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="mt-2 h-4 w-28" />
            </Card>
          ))}
        </div>
      )}

      <Card className="p-5">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-8 w-20 rounded-lg" />
        </div>
        <div className="mt-4 space-y-3">
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="size-9 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <Skeleton className="h-3 w-2/3" />
                <Skeleton className="h-2.5 w-1/3" />
              </div>
              <Skeleton className="h-3 w-16 shrink-0" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
