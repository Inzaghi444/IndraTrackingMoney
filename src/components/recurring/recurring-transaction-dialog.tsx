'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Plus, Loader2 } from 'lucide-react';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MoneyInput } from '@/components/shared/money-input';
import { formatNumber } from '@/lib/money';
import {
  createRecurringTransaction,
  updateRecurringTransaction,
} from '@/server/actions/recurring';
import {
  createRecurringTransactionSchema,
  type CreateRecurringTransactionInput,
} from '@/lib/validators/recurring';
import type { RecurringTransactionRow } from '@/server/queries/recurring';

type FormValues = CreateRecurringTransactionInput;

export function RecurringTransactionDialog({
  categories,
  wallets,
  initial,
  trigger,
}: {
  categories: { id: string; name: string; type: string }[];
  wallets: { id: string; name: string; icon: string }[];
  initial?: RecurringTransactionRow;
  trigger?: React.ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const mode = initial ? 'edit' : 'create';

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(createRecurringTransactionSchema) as never,
    defaultValues: initial
      ? {
          type: initial.type,
          amount: formatNumber(Number(initial.amount)),
          walletId: initial.walletId,
          categoryId: initial.categoryId ?? undefined,
          transferWalletId: initial.transferWalletId ?? undefined,
          description: initial.description,
          note: initial.note ?? undefined,
          frequency: initial.frequency,
          interval: initial.interval,
          dayOfMonth: initial.dayOfMonth ?? undefined,
          dayOfWeek: initial.dayOfWeek ?? undefined,
          startDate: initial.startDate.toISOString().split('T')[0],
          endDate: initial.endDate?.toISOString().split('T')[0] ?? undefined,
        }
      : {
          type: 'expense',
          amount: '',
          frequency: 'monthly',
          interval: 1,
          startDate: new Date().toISOString().split('T')[0],
        },
  });

  const type = useWatch({ control, name: 'type' }) ?? 'expense';
  const frequency = useWatch({ control, name: 'frequency' }) ?? 'monthly';
  const amount = useWatch({ control, name: 'amount' }) ?? '';
  const walletId = useWatch({ control, name: 'walletId' }) ?? '';
  const transferWalletId = useWatch({ control, name: 'transferWalletId' }) ?? '';
  const categoryId = useWatch({ control, name: 'categoryId' }) ?? '';
  const dayOfWeek = useWatch({ control, name: 'dayOfWeek' });

  async function onSubmit(values: FormValues) {
    startTransition(async () => {
      const result = initial
        ? await updateRecurringTransaction({ ...values, id: initial.id })
        : await createRecurringTransaction(values);

      if (!result.ok) {
        if (result.fieldErrors) {
          toast.error(result.error);
        } else {
          toast.error(result.error);
        }
        return;
      }

      toast.success(mode === 'create' ? 'Transaksi berulang dibuat' : 'Perubahan tersimpan');
      setOpen(false);
      reset();
      router.refresh();
    });
  }

  const incomeCategories = categories.filter((c) => c.type === 'income');
  const expenseCategories = categories.filter((c) => c.type === 'expense');
  const availableCategories = type === 'income' ? incomeCategories : expenseCategories;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button size="sm">
            <Plus className="size-4" strokeWidth={1.75} />
            Tambah
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? 'Transaksi Berulang Baru' : 'Edit Transaksi Berulang'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          {/* Tipe transaksi */}
          <div className="grid grid-cols-3 gap-2">
            {(['expense', 'income', 'transfer'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setValue('type', t);
                  if (t === 'transfer') {
                    setValue('categoryId', undefined);
                  } else {
                    setValue('transferWalletId', undefined);
                  }
                }}
                className={`rounded-md border px-3 py-2 text-sm transition-colors ${
                  type === t
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border hover:bg-secondary'
                }`}
              >
                {t === 'expense' ? 'Pengeluaran' : t === 'income' ? 'Pemasukan' : 'Transfer'}
              </button>
            ))}
          </div>

          {/* Nominal */}
          <div className="space-y-1.5">
            <Label htmlFor="recurring-amount">Nominal</Label>
            <MoneyInput
              id="recurring-amount"
              value={amount}
              onChange={(v) => setValue('amount', v)}
              invalid={!!errors.amount}
              autoFocus={!initial}
            />
            {errors.amount && (
              <p className="text-xs text-destructive">{errors.amount.message}</p>
            )}
          </div>

          {/* Deskripsi */}
          <div className="space-y-1.5">
            <Label htmlFor="recurring-description">Deskripsi</Label>
            <Input
              id="recurring-description"
              placeholder="Tagihan listrik"
              maxLength={255}
              aria-invalid={!!errors.description}
              {...register('description')}
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description.message}</p>
            )}
          </div>

          {/* Dompet & Kategori/Transfer */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="recurring-wallet">
                {type === 'transfer' ? 'Dari dompet' : 'Dompet'}
              </Label>
              <Select value={walletId} onValueChange={(v) => setValue('walletId', v)}>
                <SelectTrigger id="recurring-wallet" aria-invalid={!!errors.walletId}>
                  <SelectValue placeholder="Pilih dompet" />
                </SelectTrigger>
                <SelectContent>
                  {wallets.map((w) => (
                    <SelectItem key={w.id} value={w.id}>
                      {w.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.walletId && (
                <p className="text-xs text-destructive">{errors.walletId.message}</p>
              )}
            </div>

            {type === 'transfer' ? (
              <div className="space-y-1.5">
                <Label htmlFor="recurring-transfer">Ke dompet</Label>
                <Select
                  value={transferWalletId}
                  onValueChange={(v) => setValue('transferWalletId', v)}
                >
                  <SelectTrigger id="recurring-transfer" aria-invalid={!!errors.transferWalletId}>
                    <SelectValue placeholder="Pilih dompet" />
                  </SelectTrigger>
                  <SelectContent>
                    {wallets.map((w) => (
                      <SelectItem key={w.id} value={w.id}>
                        {w.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.transferWalletId && (
                  <p className="text-xs text-destructive">{errors.transferWalletId.message}</p>
                )}
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="recurring-category">Kategori</Label>
                <Select
                  value={categoryId}
                  onValueChange={(v) => setValue('categoryId', v)}
                >
                  <SelectTrigger id="recurring-category" aria-invalid={!!errors.categoryId}>
                    <SelectValue placeholder="Pilih kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCategories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.categoryId && (
                  <p className="text-xs text-destructive">{errors.categoryId.message}</p>
                )}
              </div>
            )}
          </div>

          {/* Jadwal berulang */}
          <div className="space-y-3 rounded-lg border border-border p-3">
            <Label className="text-xs font-medium">Jadwal Berulang</Label>

            {/* Frequency */}
            <div className="space-y-1.5">
              <Label htmlFor="recurring-frequency" className="text-xs text-muted-foreground">
                Frekuensi
              </Label>
              <Tabs
                value={frequency}
                onValueChange={(v) => setValue('frequency', v as FormValues['frequency'])}
              >
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="daily">Harian</TabsTrigger>
                  <TabsTrigger value="weekly">Mingguan</TabsTrigger>
                  <TabsTrigger value="monthly">Bulanan</TabsTrigger>
                  <TabsTrigger value="yearly">Tahunan</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {/* Interval */}
            <div className="space-y-1.5">
              <Label htmlFor="recurring-interval" className="text-xs text-muted-foreground">
                Setiap
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="recurring-interval"
                  type="number"
                  min={1}
                  max={100}
                  className="w-20"
                  {...register('interval')}
                />
                <span className="text-sm text-muted-foreground">
                  {frequency === 'daily'
                    ? 'hari'
                    : frequency === 'weekly'
                      ? 'minggu'
                      : frequency === 'monthly'
                        ? 'bulan'
                        : 'tahun'}
                </span>
              </div>
              {errors.interval && (
                <p className="text-xs text-destructive">{errors.interval.message}</p>
              )}
            </div>

            {/* Day of month untuk monthly */}
            {frequency === 'monthly' && (
              <div className="space-y-1.5">
                <Label htmlFor="recurring-day-month" className="text-xs text-muted-foreground">
                  Tanggal
                </Label>
                <Input
                  id="recurring-day-month"
                  type="number"
                  min={1}
                  max={31}
                  placeholder="1-31"
                  className="w-20"
                  {...register('dayOfMonth')}
                />
                {errors.dayOfMonth && (
                  <p className="text-xs text-destructive">{errors.dayOfMonth.message}</p>
                )}
              </div>
            )}

            {/* Day of week untuk weekly */}
            {frequency === 'weekly' && (
              <div className="space-y-1.5">
                <Label htmlFor="recurring-day-week" className="text-xs text-muted-foreground">
                  Hari
                </Label>
                <Select
                  value={dayOfWeek !== undefined && dayOfWeek !== null ? String(dayOfWeek) : ''}
                  onValueChange={(v) => setValue('dayOfWeek', v ? Number(v) : undefined)}
                >
                  <SelectTrigger id="recurring-day-week">
                    <SelectValue placeholder="Pilih hari" />
                  </SelectTrigger>
                  <SelectContent>
                    {['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'].map((day, i) => (
                      <SelectItem key={i} value={String(i)}>
                        {day}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.dayOfWeek && (
                  <p className="text-xs text-destructive">{errors.dayOfWeek.message}</p>
                )}
              </div>
            )}

            {/* Tanggal mulai & akhir */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="recurring-start" className="text-xs text-muted-foreground">
                  Mulai
                </Label>
                <Input
                  id="recurring-start"
                  type="date"
                  aria-invalid={!!errors.startDate}
                  {...register('startDate')}
                />
                {errors.startDate && (
                  <p className="text-xs text-destructive">{errors.startDate.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="recurring-end" className="text-xs text-muted-foreground">
                  Berakhir (opsional)
                </Label>
                <Input id="recurring-end" type="date" {...register('endDate')} />
                {errors.endDate && (
                  <p className="text-xs text-destructive">{errors.endDate.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Catatan */}
          <div className="space-y-1.5">
            <Label htmlFor="recurring-note">Catatan (opsional)</Label>
            <Input id="recurring-note" placeholder="Catatan tambahan" {...register('note')} />
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button type="submit" disabled={pending} className="flex-1">
              {pending && <Loader2 className="size-4 animate-spin" />}
              {mode === 'create' ? 'Simpan' : 'Perbarui'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={pending}
            >
              Batal
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
