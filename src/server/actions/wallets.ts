'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { db } from '@/lib/db';
import { requireUserAction } from '@/lib/session';
import {
  createWalletSchema,
  updateWalletSchema,
  walletIdSchema,
} from '@/lib/validators/wallet';
import { actionError, type ActionResult } from '@/lib/action-result';

function fail(error: string, fieldErrors?: Record<string, string[]>): ActionResult<never> {
  return actionError(error, fieldErrors);
}

function revalidateWallets() {
  revalidatePath('/wallets');
  revalidatePath('/settings');
  revalidatePath('/transactions');
  revalidatePath('/dashboard');
}

/** Nama dompet unik per user (tanpa membedakan huruf besar/kecil). */
async function nameTaken(userId: string, name: string, excludeId?: string) {
  const duplicate = await db.wallet.findFirst({
    where: {
      userId,
      isArchived: false,
      name: { equals: name, mode: 'insensitive' },
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  });
  return Boolean(duplicate);
}

async function findOwnedWallet(userId: string, id: string) {
  return db.wallet.findFirst({
    where: { id, userId },
    select: { id: true, name: true, isArchived: true, isDefault: true },
  });
}

export async function createWallet(input: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireUserAction();

  const parsed = createWalletSchema.safeParse(input);
  if (!parsed.success) {
    return fail('Data dompet tidak valid', z.flattenError(parsed.error).fieldErrors);
  }

  const data = parsed.data;
  if (await nameTaken(user.id, data.name)) {
    return fail(`Dompet dengan nama "${data.name}" sudah ada`);
  }

  const existingCount = await db.wallet.count({ where: { userId: user.id } });

  const created = await db.wallet.create({
    data: {
      userId: user.id,
      name: data.name,
      type: data.type,
      initialBalance: BigInt(data.initialBalance),
      color: data.color,
      icon: data.icon,
      // Dompet pertama otomatis jadi dompet utama.
      isDefault: existingCount === 0,
      sortOrder: existingCount,
    },
    select: { id: true },
  });

  revalidateWallets();
  return { ok: true, data: { id: created.id } };
}

export async function updateWallet(input: unknown): Promise<ActionResult> {
  const user = await requireUserAction();

  const parsed = updateWalletSchema.safeParse(input);
  if (!parsed.success) {
    return fail('Data dompet tidak valid', z.flattenError(parsed.error).fieldErrors);
  }

  const { id, ...rest } = parsed.data;

  const existing = await findOwnedWallet(user.id, id);
  if (!existing) return fail('Dompet tidak ditemukan');
  if (existing.isArchived) return fail('Pulihkan dompet dulu sebelum mengubahnya');
  if (rest.name && (await nameTaken(user.id, rest.name, id))) {
    return fail(`Dompet dengan nama "${rest.name}" sudah ada`);
  }

  await db.wallet.update({
    where: { id },
    data: {
      ...(rest.name !== undefined ? { name: rest.name } : {}),
      ...(rest.type !== undefined ? { type: rest.type } : {}),
      ...(rest.initialBalance !== undefined
        ? { initialBalance: BigInt(rest.initialBalance) }
        : {}),
      ...(rest.color !== undefined ? { color: rest.color } : {}),
      ...(rest.icon !== undefined ? { icon: rest.icon } : {}),
    },
  });

  revalidateWallets();
  return { ok: true, data: undefined };
}

/**
 * Arsipkan dompet tanpa menghapus riwayat transaksi.
 * Dompet utama akan dipindahkan ke dompet aktif lain agar tidak kosong.
 */
export async function archiveWallet(input: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireUserAction();

  const parsed = walletIdSchema.safeParse(input);
  if (!parsed.success) return fail('ID dompet tidak valid');

  const wallet = await findOwnedWallet(user.id, parsed.data.id);
  if (!wallet) return fail('Dompet tidak ditemukan');
  if (wallet.isArchived) return fail('Dompet sudah diarsipkan');

  const alternative = await db.wallet.findFirst({
    where: { userId: user.id, isArchived: false, id: { not: wallet.id } },
    select: { id: true },
    orderBy: { createdAt: 'asc' },
  });

  if (!alternative) {
    return fail('Tidak bisa mengarsipkan satu-satunya dompet aktif');
  }

  await db.$transaction([
    db.wallet.update({
      where: { id: wallet.id },
      data: { isArchived: true, isDefault: false },
    }),
    ...(wallet.isDefault
      ? [
          db.wallet.update({
            where: { id: alternative.id },
            data: { isDefault: true },
          }),
        ]
      : []),
  ]);

  revalidateWallets();
  return { ok: true, data: { id: wallet.id } };
}

export async function restoreWallet(input: unknown): Promise<ActionResult> {
  const user = await requireUserAction();

  const parsed = walletIdSchema.safeParse(input);
  if (!parsed.success) return fail('ID dompet tidak valid');

  const wallet = await findOwnedWallet(user.id, parsed.data.id);
  if (!wallet) return fail('Dompet tidak ditemukan');
  if (!wallet.isArchived) return fail('Dompet tidak sedang diarsipkan');

  if (await nameTaken(user.id, wallet.name)) {
    return fail(`Dompet "${wallet.name}" sudah ada. Ganti nama dompet aktif dulu.`);
  }

  await db.wallet.update({
    where: { id: wallet.id },
    data: { isArchived: false },
  });

  revalidateWallets();
  return { ok: true, data: undefined };
}

export async function setDefaultWallet(input: unknown): Promise<ActionResult> {
  const user = await requireUserAction();

  const parsed = walletIdSchema.safeParse(input);
  if (!parsed.success) return fail('ID dompet tidak valid');

  const wallet = await findOwnedWallet(user.id, parsed.data.id);
  if (!wallet) return fail('Dompet tidak ditemukan');
  if (wallet.isArchived) return fail('Dompet yang diarsipkan tidak bisa dijadikan utama');

  await db.$transaction([
    db.wallet.updateMany({
      where: { userId: user.id, isDefault: true },
      data: { isDefault: false },
    }),
    db.wallet.update({
      where: { id: wallet.id },
      data: { isDefault: true },
    }),
  ]);

  revalidateWallets();
  revalidatePath('/transactions');
  return { ok: true, data: undefined };
}
