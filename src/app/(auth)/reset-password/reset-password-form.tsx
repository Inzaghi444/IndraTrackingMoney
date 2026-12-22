'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Eye, EyeOff, Loader2, ShieldAlert } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authClient } from '@/lib/auth-client';
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from '@/lib/validators/account';

export function ResetPasswordForm({
  token,
  invalidLink,
}: {
  token: string;
  invalidLink: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [linkError, setLinkError] = useState(invalidLink || !token);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token, newPassword: '', confirmPassword: '' },
  });

  async function onSubmit(values: ResetPasswordInput) {
    setPending(true);
    try {
      const { error } = await authClient.resetPassword({
        newPassword: values.newPassword,
        token: values.token,
      });

      if (error) {
        if (error.code === 'INVALID_TOKEN' || error.status === 400) {
          setLinkError(true);
          toast.error('Tautan reset tidak valid atau sudah kedaluwarsa.');
          return;
        }
        toast.error('Gagal menyimpan password baru. Coba lagi sebentar lagi.');
        return;
      }

      toast.success('Password berhasil diperbarui. Silakan masuk.');
      router.push('/login');
      router.refresh();
    } catch {
      toast.error('Gagal menyimpan password baru. Cek koneksi lalu coba lagi.');
    } finally {
      setPending(false);
    }
  }

  if (linkError) {
    return (
      <div>
        <div className="mb-4 text-destructive">
          <ShieldAlert className="size-5" strokeWidth={1.75} />
        </div>
        <h2 className="text-2xl font-semibold tracking-[-0.02em]">Tautan tidak valid</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          Tautan reset sudah kedaluwarsa atau pernah dipakai. Minta tautan baru untuk melanjutkan.
        </p>
        <Button size="lg" className="mt-6 w-full" asChild>
          <Link href="/forgot-password">Minta tautan baru</Link>
        </Button>
        <Button variant="ghost" size="lg" className="mt-2 w-full" asChild>
          <Link href="/login">Kembali ke halaman masuk</Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-7">
        <h2 className="text-2xl font-semibold tracking-[-0.02em]">Buat password baru</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Gunakan minimal 8 karakter. Setelah tersimpan, kamu bisa langsung masuk.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <input type="hidden" {...register('token')} />

        <div className="space-y-1.5">
          <Label htmlFor="newPassword">Password baru</Label>
          <div className="relative">
            <Input
              id="newPassword"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="••••••••"
              className="pr-10"
              aria-invalid={!!errors.newPassword}
              {...register('newPassword')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errors.newPassword && (
            <p className="text-xs text-destructive">{errors.newPassword.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword">Ulangi password</Label>
          <Input
            id="confirmPassword"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="••••••••"
            aria-invalid={!!errors.confirmPassword}
            {...register('confirmPassword')}
          />
          {errors.confirmPassword && (
            <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>
          )}
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending && <Loader2 className="size-4 animate-spin" />}
          {pending ? 'Menyimpan...' : 'Simpan password baru'}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        <Link
          href="/login"
          className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
        >
          Kembali ke halaman masuk
        </Link>
      </p>
    </div>
  );
}
