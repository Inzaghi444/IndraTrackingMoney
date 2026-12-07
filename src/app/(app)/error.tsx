'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

import { Button } from '@/components/ui/button';

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertTriangle className="size-6" />
      </div>
      <h1 className="text-lg font-semibold tracking-tight">Ada yang tidak berjalan lancar</h1>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Halaman gagal dimuat. Coba lagi — kalau masih gagal, periksa koneksi database atau
        kembali beberapa saat lagi.
      </p>
      <Button className="mt-5" onClick={reset}>
        <RefreshCw className="size-4" />
        Coba lagi
      </Button>
      {error.digest && (
        <p className="mt-4 text-[11px] text-muted-foreground">Kode kesalahan: {error.digest}</p>
      )}
    </div>
  );
}
