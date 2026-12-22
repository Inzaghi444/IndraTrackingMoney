import Link from 'next/link';
import { FileQuestion } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-5 text-center">
      <FileQuestion className="size-5 text-muted-foreground" strokeWidth={1.75} />
      <h1 className="mt-3 text-lg font-semibold">Halaman tidak ditemukan</h1>
      <p className="mt-1 max-w-xs text-sm text-muted-foreground">
        Tautan ini mungkin sudah dipindahkan atau tidak pernah ada.
      </p>
      <Button asChild size="sm" className="mt-5">
        <Link href="/dashboard">Kembali ke dashboard</Link>
      </Button>
    </div>
  );
}
