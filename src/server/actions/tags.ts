'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireUserAction } from '@/lib/session';
import { actionError, type ActionResult } from '@/lib/action-result';
import { renameTagSchema, deleteTagSchema } from '@/lib/validators/tags';

function revalidateTags() {
  revalidatePath('/tags');
  revalidatePath('/transactions');
  revalidatePath('/dashboard');
  revalidatePath('/reports');
}

/** Ganti nama tag. Bentrok dengan tag lain milik user ditolak. */
export async function renameTag(input: unknown): Promise<ActionResult> {
  const user = await requireUserAction();

  const parsed = renameTagSchema.safeParse(input);
  if (!parsed.success) {
    return actionError('Data tag tidak valid', parsed.error.flatten().fieldErrors);
  }

  const { id, name } = parsed.data;

  const existing = await db.tag.findFirst({
    where: { id, userId: user.id },
    select: { id: true, name: true },
  });
  if (!existing) return actionError('Tag tidak ditemukan');

  if (existing.name.toLowerCase() !== name.toLowerCase()) {
    const clash = await db.tag.findFirst({
      where: {
        userId: user.id,
        name: { equals: name, mode: 'insensitive' },
        id: { not: id },
      },
      select: { id: true },
    });
    if (clash) return actionError('Tag dengan nama itu sudah ada');
  }

  await db.tag.update({ where: { id }, data: { name } });

  revalidateTags();
  return { ok: true, data: undefined };
}

/** Hapus tag; tautan ke transaksi ikut terhapus lewat cascade. */
export async function deleteTag(input: unknown): Promise<ActionResult> {
  const user = await requireUserAction();

  const parsed = deleteTagSchema.safeParse(input);
  if (!parsed.success) return actionError('Data tag tidak valid');

  const existing = await db.tag.findFirst({
    where: { id: parsed.data.id, userId: user.id },
    select: { id: true },
  });
  if (!existing) return actionError('Tag tidak ditemukan');

  await db.tag.delete({ where: { id: existing.id } });

  revalidateTags();
  return { ok: true, data: undefined };
}
