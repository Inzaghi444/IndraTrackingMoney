'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Camera, Loader2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

export function AvatarUploader({
  currentImage,
  name,
}: {
  currentImage: string | null;
  name: string;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const image = preview ?? currentImage;
  const initials = getInitials(name);

  async function handleFile(file: File) {
    if (!file.type.startsWith('image/')) {
      toast.error('File harus berupa gambar (JPG/PNG/WebP).');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Ukuran foto maksimal 2MB.');
      return;
    }

    // Preview instan
    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('avatar', file);

      const res = await fetch('/api/user/avatar', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setPreview(null);
        toast.error(data.error ?? 'Gagal upload foto.');
        return;
      }

      toast.success('Foto profil diperbarui.');
      router.refresh();
    } catch {
      setPreview(null);
      toast.error('Gagal upload foto. Cek koneksi lalu coba lagi.');
    } finally {
      setUploading(false);
      URL.revokeObjectURL(localUrl);
    }
  }

  async function handleRemove() {
    setUploading(true);
    try {
      const res = await fetch('/api/user/avatar', { method: 'DELETE' });
      if (!res.ok) {
        toast.error('Gagal hapus foto.');
        return;
      }
      setPreview(null);
      toast.success('Foto profil dihapus.');
      router.refresh();
    } catch {
      toast.error('Gagal hapus foto. Cek koneksi lalu coba lagi.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className={cn(
          'group relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary text-base font-semibold text-muted-foreground transition-colors hover:border-primary disabled:opacity-60',
        )}
        aria-label="Ganti foto profil"
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={name} className="size-full object-cover" />
        ) : (
          <span>{initials || '?'}</span>
        )}
        <span className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
          {uploading ? (
            <Loader2 className="size-5 animate-spin text-white" />
          ) : (
            <Camera className="size-5 text-white" />
          )}
        </span>
      </button>

      <div className="min-w-0 flex-1 space-y-1.5">
        <p className="text-sm font-medium">Foto profil</p>
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Klik foto untuk mengunggah. JPG/PNG/WebP, maks 2MB.
        </p>
        {currentImage && !uploading && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive"
            onClick={handleRemove}
          >
            <Trash2 className="size-3.5" />
            Hapus foto
          </Button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
          e.target.value = '';
        }}
      />
    </div>
  );
}
