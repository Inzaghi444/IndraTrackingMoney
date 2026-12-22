'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ArrowLeft, Loader2, MailCheck } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authClient } from '@/lib/auth-client';
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from '@/lib/validators/account';

export default function ForgotPasswordPage() {
  const [pending, setPending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  async function onSubmit(values: ForgotPasswordInput) {
    setPending(true);
    try {
      const { error } = await authClient.requestPasswordReset({
        email: values.email,
      });

      if (error) {
        toast.error('Gagal mengirim tautan reset. Coba lagi sebentar lagi.');
        return;
      }

      // Pesan sengaja generik agar tidak membocorkan email mana yang terdaftar.
      setSentTo(values.email);
    } catch {
      toast.error('Gagal mengirim tautan reset. Cek koneksi lalu coba lagi.');
    } finally {
      setPending(false);
    }
  }

  if (sentTo) {
    return (
      <div>
        <div className="mb-4 text-muted-foreground">
          <MailCheck className="size-5" strokeWidth={1.75} />
        </div>
        <h2 className="text-2xl font-semibold tracking-[-0.02em]">Cek emailmu</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          Kalau <span className="text-foreground">{sentTo}</span> terdaftar, kami sudah mengirim
          tautan untuk membuat password baru. Tautan berlaku 30 menit.
        </p>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Tidak menemukan emailnya? Cek folder spam, atau kirim ulang.
        </p>

        <div className="mt-6 space-y-2">
          <Button
            variant="outline"
            size="lg"
            className="w-full"
            onClick={() => setSentTo(null)}
          >
            Kirim ulang
          </Button>
          <Button variant="ghost" size="lg" className="w-full" asChild>
            <Link href="/login">
              <ArrowLeft className="size-4" />
              Kembali ke halaman masuk
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-7">
        <h2 className="text-2xl font-semibold tracking-[-0.02em]">Lupa password?</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Masukkan email akunmu. Kami akan mengirim tautan untuk membuat password baru.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="nama@email.com"
            aria-invalid={!!errors.email}
            {...register('email')}
          />
          {errors.email && (
            <p className="text-xs text-destructive">{errors.email.message}</p>
          )}
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending && <Loader2 className="size-4 animate-spin" />}
          {pending ? 'Mengirim...' : 'Kirim tautan reset'}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Ingat passwordmu?{' '}
        <Link
          href="/login"
          className="ml-1 text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
        >
          Masuk
        </Link>
      </p>
    </div>
  );
}
