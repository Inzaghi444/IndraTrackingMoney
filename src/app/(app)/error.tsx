'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

import { Button } from '@/components/ui/button';

export default function AppError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <div className="mb-3 text-destructive">
        <AlertTriangle className="size-5" strokeWidth={1.75} />
      </div>
      <h1 className="text-lg font-semibold">Ada yang tidak berjalan lancar</h1>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Halaman gagal dimuat. Coba lagi — kalau masih gagal, koneksi database mungkin
        sedang lambat. Data kamu tetap aman.
      </p>
      <Button className="mt-5" onClick={retry}>
        <RefreshCw className="size-4" strokeWidth={1.75} />
        Coba lagi
      </Button>
    </div>
  );
}
