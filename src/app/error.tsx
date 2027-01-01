'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

import { Button } from '@/components/ui/button';

/**
 * Error boundary tingkat root. Menangkap error dari nested layout (mis.
 * AppLayout yang gagal ambil session saat database timeout) tanpa
 * mengganti seluruh root layout seperti global-error.
 */
export default function RootError({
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
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-6 text-center">
      <div className="mb-3 text-destructive">
        <AlertTriangle className="size-6" strokeWidth={1.75} />
      </div>
      <h1 className="text-lg font-semibold text-foreground">Halaman gagal dimuat</h1>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Biasanya ini karena koneksi ke database sedang lambat. Coba lagi sebentar —
        data kamu tetap aman.
      </p>
      <Button className="mt-5" onClick={retry}>
        <RefreshCw className="size-4" strokeWidth={1.75} />
        Coba lagi
      </Button>
    </div>
  );
}
