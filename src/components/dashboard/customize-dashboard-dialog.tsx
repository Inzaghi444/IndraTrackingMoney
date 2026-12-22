'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ArrowDown, ArrowUp, Eye, EyeOff, Loader2, RotateCcw, SlidersHorizontal } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import {
  DASHBOARD_WIDGETS,
  DEFAULT_DASHBOARD_LAYOUT,
  parseDashboardLayout,
  type DashboardWidgetId,
} from '@/lib/dashboard-layout';
import { saveDashboardLayout, resetDashboardLayout } from '@/server/actions/dashboard';

type WidgetMeta = (typeof DASHBOARD_WIDGETS)[number];

/**
 * Panel pengaturan kartu dashboard.
 * State lokal: daftar id yang tampil (urutan = urutan di dashboard).
 * Kartu yang tidak ada di daftar ditampilkan di bagian bawah sebagai tersembunyi.
 */
export function CustomizeDashboardDialog({
  layout,
}: {
  layout: DashboardWidgetId[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [visible, setVisible] = useState<DashboardWidgetId[]>(layout);

  function openDialog() {
    setVisible(layout); // sinkron ke layout server saat dibuka
    setOpen(true);
  }

  function toggle(id: DashboardWidgetId) {
    setVisible((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function move(id: DashboardWidgetId, dir: -1 | 1) {
    setVisible((prev) => {
      const idx = prev.indexOf(id);
      if (idx < 0) return prev;
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  }

  function save() {
    startTransition(async () => {
      const result = await saveDashboardLayout({ widgets: visible });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success('Susunan dashboard disimpan');
      setOpen(false);
      router.refresh();
    });
  }

  function reset() {
    startTransition(async () => {
      const result = await resetDashboardLayout();
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setVisible(parseDashboardLayout(DEFAULT_DASHBOARD_LAYOUT));
      toast.success('Dashboard dikembalikan ke susunan bawaan');
      setOpen(false);
      router.refresh();
    });
  }

  const hidden = DASHBOARD_WIDGETS.filter((w) => !visible.includes(w.id));

  return (
    <>
      <Button variant="outline" size="sm" onClick={openDialog}>
        <SlidersHorizontal className="size-4" strokeWidth={1.75} />
        <span className="hidden sm:inline">Atur</span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Atur dashboard</DialogTitle>
            <DialogDescription>
              Tampilkan, sembunyikan, dan urutkan kartu sesuai kebutuhanmu
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Kartu tampil — bisa diurutkan */}
            <div>
              <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                Tampil ({visible.length})
              </p>
              {visible.length === 0 ? (
                <p className="rounded-md border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
                  Semua kartu disembunyikan. Dashboard akan kosong.
                </p>
              ) : (
                <ul className="overflow-hidden rounded-lg border border-border">
                  {visible.map((id, idx) => {
                    const meta = DASHBOARD_WIDGETS.find((w) => w.id === id)!;
                    return (
                      <li
                        key={id}
                        className={cn(
                          'flex items-center gap-2 bg-card px-3 py-2',
                          idx > 0 && 'border-t border-border',
                        )}
                      >
                        <span className="tabular w-5 shrink-0 text-[11px] text-muted-foreground">
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm">{meta.label}</p>
                          <p className="truncate text-[11px] text-muted-foreground">
                            {meta.hint}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => move(id, -1)}
                          disabled={idx === 0 || pending}
                          className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-30"
                          aria-label={`Naikkan ${meta.label}`}
                        >
                          <ArrowUp className="size-3.5" strokeWidth={1.75} />
                        </button>
                        <button
                          type="button"
                          onClick={() => move(id, 1)}
                          disabled={idx === visible.length - 1 || pending}
                          className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-30"
                          aria-label={`Turunkan ${meta.label}`}
                        >
                          <ArrowDown className="size-3.5" strokeWidth={1.75} />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggle(id)}
                          disabled={pending}
                          className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-30"
                          aria-label={`Sembunyikan ${meta.label}`}
                        >
                          <EyeOff className="size-3.5" strokeWidth={1.75} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Kartu tersembunyi */}
            {hidden.length > 0 && (
              <div>
                <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  Disembunyikan ({hidden.length})
                </p>
                <ul className="overflow-hidden rounded-lg border border-dashed border-border">
                  {hidden.map((meta: WidgetMeta, idx) => (
                    <li
                      key={meta.id}
                      className={cn(
                        'flex items-center gap-2 bg-card px-3 py-2',
                        idx > 0 && 'border-t border-border',
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-muted-foreground">{meta.label}</p>
                        <p className="truncate text-[11px] text-muted-foreground">{meta.hint}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggle(meta.id)}
                        disabled={pending}
                        className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-30"
                        aria-label={`Tampilkan ${meta.label}`}
                      >
                        <Eye className="size-3.5" strokeWidth={1.75} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <DialogFooter className="sm:justify-between">
            <Button variant="ghost" size="sm" onClick={reset} disabled={pending}>
              <RotateCcw className="size-4" strokeWidth={1.75} />
              Bawaan
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setOpen(false)} disabled={pending}>
                Batal
              </Button>
              <Button size="sm" onClick={save} disabled={pending}>
                {pending && <Loader2 className="size-4 animate-spin" />}
                Simpan
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
