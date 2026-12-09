'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2, Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MoneyInput } from '@/components/shared/money-input';
import { WALLET_ICON_OPTIONS, WalletIcon } from '@/components/wallets/wallet-icon';
import { createWalletSchema } from '@/lib/validators/wallet';
import { createWallet, updateWallet } from '@/server/actions/wallets';
import { cn } from '@/lib/utils';

export type WalletFormInitial = {
  id: string;
  name: string;
  type: string;
  initialBalance: number;
  color: string;
  icon: string;
};

type FormValues = {
  name: string;
  type: 'cash' | 'bank' | 'ewallet' | 'credit' | 'investment';
  initialBalance: string;
  color: string;
  icon: string;
};

/** Palet pigmen redup — tetap terbedakan, tidak menyaingi tinta utama. */
const COLORS = [
  '#145c54',
  '#33556b',
  '#4a4458',
  '#7a3b45',
  '#9d3b2c',
  '#a35b2a',
  '#8a5f1c',
  '#4f6b3a',
  '#6d675a',
  '#8a8375',
];

const TYPES = [
  { value: 'cash', label: 'Tunai' },
  { value: 'bank', label: 'Bank' },
  { value: 'ewallet', label: 'E-wallet' },
  { value: 'credit', label: 'Kartu kredit' },
  { value: 'investment', label: 'Investasi' },
] as const;

export function WalletFormDialog({
  initial,
  trigger,
}: {
  initial?: WalletFormInitial;
  trigger?: React.ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues, unknown, FormValues>({
    resolver: zodResolver(createWalletSchema) as never,
    defaultValues: {
      name: initial?.name ?? '',
      type: (initial?.type as FormValues['type']) ?? 'cash',
      initialBalance: initial ? String(initial.initialBalance) : '',
      color: initial?.color ?? '#145c54',
      icon: initial?.icon ?? 'wallet',
    },
  });

  function onSubmit(values: FormValues) {
    startTransition(async () => {
      const result = initial
        ? await updateWallet({ ...values, id: initial.id })
        : await createWallet(values);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success(initial ? 'Dompet diperbarui.' : 'Dompet ditambahkan.');
      setOpen(false);
      if (!initial) reset();
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button size="sm">
            <Plus className="size-4" />
            Tambah dompet
          </Button>
        )}
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>{initial ? 'Ubah dompet' : 'Tambah dompet'}</DialogTitle>
          <DialogDescription>
            {initial
              ? 'Ubah nama, jenis, atau saldo awal dompet ini.'
              : 'Pisahkan uang berdasarkan tempat penyimpanannya, mis. tunai, bank, atau e-wallet.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="wallet-name">Nama dompet</Label>
            <Input
              id="wallet-name"
              placeholder="mis. BCA, GoPay, Dompet tunai"
              aria-invalid={!!errors.name}
              {...register('name')}
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Jenis</Label>
            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="wallet-balance">Saldo awal</Label>
            <Controller
              control={control}
              name="initialBalance"
              render={({ field }) => (
                <MoneyInput
                  id="wallet-balance"
                  value={field.value}
                  onChange={field.onChange}
                  invalid={!!errors.initialBalance}
                />
              )}
            />
            {errors.initialBalance && (
              <p className="text-xs text-destructive">{errors.initialBalance.message}</p>
            )}
            <p className="text-[11px] text-muted-foreground">
              Saldo saat ini = saldo awal + pemasukan − pengeluaran ± transfer.
            </p>
          </div>

          <div className="space-y-2">
            <Label>Warna</Label>
            <Controller
              control={control}
              name="color"
              render={({ field }) => (
                <div className="flex flex-wrap gap-2">
                  {COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => field.onChange(color)}
                      aria-label={`Warna ${color}`}
                      aria-pressed={field.value === color}
                      className={cn(
                        'size-7 rounded-full transition-[box-shadow] duration-150',
                        field.value === color
                          ? 'ring-2 ring-foreground ring-offset-2 ring-offset-card'
                          : 'ring-1 ring-border hover:ring-muted-foreground',
                      )}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              )}
            />
          </div>

          <div className="space-y-2">
            <Label>Ikon</Label>
            <Controller
              control={control}
              name="icon"
              render={({ field }) => (
                <div className="flex flex-wrap gap-1.5">
                  {WALLET_ICON_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => field.onChange(opt.value)}
                      aria-label={opt.label}
                      aria-pressed={field.value === opt.value}
                      className={cn(
                        'rounded-md p-1 transition-colors duration-150',
                        field.value === opt.value
                          ? 'bg-secondary'
                          : 'hover:bg-secondary/50',
                      )}
                    >
                      <WalletIcon icon={opt.value} size="sm" className="border-0 bg-transparent" />
                    </button>
                  ))}
                </div>
              )}
            />
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={pending}>
            {pending && <Loader2 className="size-4 animate-spin" />}
            {pending ? 'Menyimpan...' : initial ? 'Simpan perubahan' : 'Tambah dompet'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
