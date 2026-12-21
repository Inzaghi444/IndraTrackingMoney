'use client';

import { useId, useRef, useState } from 'react';
import { Hash, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

/**
 * Input tag bergaya chip dengan autocomplete dari tag yang sudah pernah dipakai.
 * Enter / koma menambah tag, Backspace saat kosong menghapus chip terakhir.
 */
export function TagInput({
  value,
  onChange,
  suggestions,
  invalid,
  id,
  placeholder = 'mis. liburan-bali',
}: {
  value: string[];
  onChange: (next: string[]) => void;
  suggestions: string[];
  invalid?: boolean;
  id?: string;
  placeholder?: string;
}) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [draft, setDraft] = useState('');
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function normalize(raw: string) {
    return raw.replace(/^#+/, '').replace(/\s+/g, ' ').trim();
  }

  function addTag(raw: string) {
    const name = normalize(raw);
    if (!name) return;
    if (value.some((v) => v.toLowerCase() === name.toLowerCase())) {
      setDraft('');
      return;
    }
    if (value.length >= 20) return;
    onChange([...value, name]);
    setDraft('');
  }

  function removeTag(name: string) {
    onChange(value.filter((v) => v !== name));
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      if (draft.trim()) {
        e.preventDefault();
        addTag(draft);
      }
      return;
    }
    if (e.key === 'Backspace' && draft === '' && value.length > 0) {
      e.preventDefault();
      removeTag(value[value.length - 1]);
    }
  }

  const filteredSuggestions = suggestions
    .filter((s) => !value.some((v) => v.toLowerCase() === s.toLowerCase()))
    .filter((s) => (draft.trim() ? s.toLowerCase().includes(draft.trim().toLowerCase()) : true))
    .slice(0, 6);

  return (
    <div className="relative">
      <div
        className={cn(
          'flex min-h-10 w-full flex-wrap items-center gap-1.5 rounded-md border border-input bg-card px-2 py-1.5 transition-[border-color,box-shadow] duration-150 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30',
          invalid && 'border-destructive ring-2 ring-destructive/20',
        )}
        onClick={() => inputRef.current?.focus()}
      >
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-xs text-foreground"
          >
            <Hash className="size-3 text-muted-foreground" strokeWidth={1.75} />
            {tag}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeTag(tag);
              }}
              className="rounded-sm text-muted-foreground transition-colors hover:text-foreground"
              aria-label={`Hapus tag ${tag}`}
            >
              <X className="size-3" strokeWidth={1.75} />
            </button>
          </span>
        ))}

        <input
          ref={inputRef}
          id={inputId}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            // beri waktu klik suggestion
            setTimeout(() => setOpen(false), 120);
            if (draft.trim()) addTag(draft);
          }}
          placeholder={value.length === 0 ? placeholder : ''}
          className="min-w-24 flex-1 bg-transparent py-0.5 text-sm outline-none placeholder:text-muted-foreground/80"
          aria-label="Tag transaksi"
        />
      </div>

      {open && filteredSuggestions.length > 0 && (
        <ul className="absolute z-50 mt-1 max-h-44 w-full overflow-y-auto rounded-md border border-border bg-popover p-1 shadow-[0_16px_40px_-24px_rgba(20,19,15,0.5)]">
          {filteredSuggestions.map((s) => (
            <li key={s}>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  addTag(s);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-1.5 rounded-sm px-2 py-1.5 text-left text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <Hash className="size-3 text-muted-foreground" strokeWidth={1.75} />
                {s}
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-1 text-[11px] text-muted-foreground">
        Tekan Enter atau koma untuk menambah. Tag baru dibuat otomatis.
      </p>
    </div>
  );
}
