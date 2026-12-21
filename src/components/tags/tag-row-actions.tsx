'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { Pencil, Trash2, Loader2, Check, X } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { renameTag, deleteTag } from '@/server/actions/tags';

export function TagRowActions({
  id,
  name,
  usage,
}: {
  id: string;
  name: string;
  usage: number;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name);

  function handleRename() {
    const next = draft.trim();
    if (!next || next === name) {
      setEditing(false);
      setDraft(name);
      return;
    }

    startTransition(async () => {
      const result = await renameTag({ id, name: next });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success('Tag diganti nama');
      setEditing(false);
      router.refresh();
    });
  }

  function handleDelete() {
    const note = usage > 0 ? ` Tag ini dipakai ${usage} transaksi.` : '';
    if (!confirm(`Hapus tag "${name}"?${note}`)) return;

    startTransition(async () => {
      const result = await deleteTag({ id });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success('Tag dihapus');
      router.refresh();
    });
  }

  if (editing) {
    return (
      <div className="flex items-center gap-1">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleRename();
            if (e.key === 'Escape') {
              setEditing(false);
              setDraft(name);
            }
          }}
          className="h-8 w-40"
          autoFocus
          aria-label="Nama tag baru"
        />
        <button
          type="button"
          onClick={handleRename}
          disabled={pending}
          className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-50"
          aria-label="Simpan nama"
        >
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" strokeWidth={1.75} />}
        </button>
        <button
          type="button"
          onClick={() => {
            setEditing(false);
            setDraft(name);
          }}
          disabled={pending}
          className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-50"
          aria-label="Batal"
        >
          <X className="size-4" strokeWidth={1.75} />
        </button>
      </div>
    );
  }

  return (
    <div className="flex shrink-0 items-center gap-0.5">
      <button
        type="button"
        onClick={() => setEditing(true)}
        disabled={pending}
        className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-50"
        aria-label={`Ganti nama tag ${name}`}
      >
        <Pencil className="size-4" strokeWidth={1.75} />
      </button>
      <button
        type="button"
        onClick={handleDelete}
        disabled={pending}
        className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
        aria-label={`Hapus tag ${name}`}
      >
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" strokeWidth={1.75} />}
      </button>
    </div>
  );
}
