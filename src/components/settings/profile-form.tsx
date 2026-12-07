'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authClient } from '@/lib/auth-client';
import {
  updateProfileSchema,
  type UpdateProfileInput,
} from '@/lib/validators/account';

export function ProfileForm({ initialName }: { initialName: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: { name: initialName },
  });

  const name = useWatch({ control, name: 'name' }) ?? '';

  async function onSubmit(values: UpdateProfileInput) {
    setPending(true);
    try {
      const { error } = await authClient.updateUser({ name: values.name });
      if (error) {
        toast.error('Gagal menyimpan nama. Coba lagi sebentar lagi.');
        return;
      }
      toast.success('Nama berhasil diperbarui.');
      router.refresh();
    } catch {
      toast.error('Gagal menyimpan nama. Cek koneksi lalu coba lagi.');
    } finally {
      setPending(false);
    }
  }

  const trimmed = name.trim();
  const canSave = isDirty && trimmed.length >= 2 && trimmed !== initialName;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="profile-name">Nama</Label>
        <Input
          id="profile-name"
          autoComplete="name"
          aria-invalid={!!errors.name}
          {...register('name')}
        />
        {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
      </div>

      <Button type="submit" size="sm" disabled={pending || !canSave}>
        {pending && <Loader2 className="size-4 animate-spin" />}
        {pending ? 'Menyimpan...' : 'Simpan nama'}
      </Button>
    </form>
  );
}
