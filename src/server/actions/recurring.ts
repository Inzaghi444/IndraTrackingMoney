'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { parseRupiah } from '@/lib/money';
import { calculateNextOccurrence } from '@/lib/recurring';
import {
  createRecurringTransactionSchema,
  updateRecurringTransactionSchema,
  toggleRecurringTransactionSchema,
  deleteRecurringTransactionSchema,
  type CreateRecurringTransactionInput,
  type UpdateRecurringTransactionInput,
  type ToggleRecurringTransactionInput,
  type DeleteRecurringTransactionInput,
} from '@/lib/validators/recurring';

type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export async function createRecurringTransaction(
  input: CreateRecurringTransactionInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requireUser();
    const parsed = createRecurringTransactionSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        error: 'Data tidak valid',
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const data = parsed.data;
    const amount = parseRupiah(data.amount);

    if (amount <= 0) {
      return { ok: false, error: 'Nominal harus lebih dari 0' };
    }

    // Validasi wallet milik user
    const wallet = await db.wallet.findFirst({
      where: { id: data.walletId, userId: user.id },
    });

    if (!wallet) {
      return { ok: false, error: 'Dompet tidak ditemukan' };
    }

    // Validasi transfer wallet
    if (data.type === 'transfer' && data.transferWalletId) {
      const transferWallet = await db.wallet.findFirst({
        where: { id: data.transferWalletId, userId: user.id },
      });
      if (!transferWallet) {
        return { ok: false, error: 'Dompet tujuan tidak ditemukan' };
      }
    }

    // Validasi kategori
    if (data.type !== 'transfer' && data.categoryId) {
      const category = await db.category.findFirst({
        where: {
          id: data.categoryId,
          OR: [{ userId: user.id }, { userId: null }],
          type: data.type,
        },
      });
      if (!category) {
        return { ok: false, error: 'Kategori tidak valid' };
      }
    }

    // Hitung next occurrence pertama kali
    const startDate = new Date(data.startDate);
    const nextOccurrence = calculateNextOccurrence(
      startDate,
      data.frequency,
      data.interval,
      data.dayOfMonth,
      data.dayOfWeek,
    );

    const recurring = await db.recurringTransaction.create({
      data: {
        userId: user.id,
        type: data.type,
        amount: BigInt(amount),
        walletId: data.walletId,
        categoryId: data.categoryId || null,
        transferWalletId: data.transferWalletId || null,
        description: data.description,
        note: data.note || null,
        frequency: data.frequency,
        interval: data.interval,
        dayOfMonth: data.dayOfMonth ?? null,
        dayOfWeek: data.dayOfWeek ?? null,
        startDate,
        endDate: data.endDate ? new Date(data.endDate) : null,
        nextOccurrence,
        isActive: true,
      },
    });

    revalidatePath('/recurring');
    return { ok: true, data: { id: recurring.id } };
  } catch (error) {
    console.error('createRecurringTransaction:', error);
    return { ok: false, error: 'Gagal membuat transaksi berulang' };
  }
}

export async function updateRecurringTransaction(
  input: UpdateRecurringTransactionInput,
): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const parsed = updateRecurringTransactionSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        error: 'Data tidak valid',
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const data = parsed.data;
    const amount = parseRupiah(data.amount);

    if (amount <= 0) {
      return { ok: false, error: 'Nominal harus lebih dari 0' };
    }

    // Cek ownership
    const existing = await db.recurringTransaction.findFirst({
      where: { id: data.id, userId: user.id },
    });

    if (!existing) {
      return { ok: false, error: 'Transaksi berulang tidak ditemukan' };
    }

    // Validasi wallet
    const wallet = await db.wallet.findFirst({
      where: { id: data.walletId, userId: user.id },
    });
    if (!wallet) {
      return { ok: false, error: 'Dompet tidak ditemukan' };
    }

    // Validasi transfer wallet
    if (data.type === 'transfer' && data.transferWalletId) {
      const transferWallet = await db.wallet.findFirst({
        where: { id: data.transferWalletId, userId: user.id },
      });
      if (!transferWallet) {
        return { ok: false, error: 'Dompet tujuan tidak ditemukan' };
      }
    }

    // Validasi kategori
    if (data.type !== 'transfer' && data.categoryId) {
      const category = await db.category.findFirst({
        where: {
          id: data.categoryId,
          OR: [{ userId: user.id }, { userId: null }],
          type: data.type,
        },
      });
      if (!category) {
        return { ok: false, error: 'Kategori tidak valid' };
      }
    }

    // Recalculate next occurrence kalau schedule berubah
    const startDate = new Date(data.startDate);
    const nextOccurrence = calculateNextOccurrence(
      startDate,
      data.frequency,
      data.interval,
      data.dayOfMonth,
      data.dayOfWeek,
    );

    await db.recurringTransaction.update({
      where: { id: data.id },
      data: {
        type: data.type,
        amount: BigInt(amount),
        walletId: data.walletId,
        categoryId: data.categoryId || null,
        transferWalletId: data.transferWalletId || null,
        description: data.description,
        note: data.note || null,
        frequency: data.frequency,
        interval: data.interval,
        dayOfMonth: data.dayOfMonth ?? null,
        dayOfWeek: data.dayOfWeek ?? null,
        startDate,
        endDate: data.endDate ? new Date(data.endDate) : null,
        nextOccurrence,
      },
    });

    revalidatePath('/recurring');
    return { ok: true, data: undefined };
  } catch (error) {
    console.error('updateRecurringTransaction:', error);
    return { ok: false, error: 'Gagal memperbarui transaksi berulang' };
  }
}

export async function toggleRecurringTransaction(
  input: ToggleRecurringTransactionInput,
): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const parsed = toggleRecurringTransactionSchema.safeParse(input);

    if (!parsed.success) {
      return { ok: false, error: 'Data tidak valid' };
    }

    const { id, isActive } = parsed.data;

    const existing = await db.recurringTransaction.findFirst({
      where: { id, userId: user.id },
    });

    if (!existing) {
      return { ok: false, error: 'Transaksi berulang tidak ditemukan' };
    }

    await db.recurringTransaction.update({
      where: { id },
      data: { isActive },
    });

    revalidatePath('/recurring');
    return { ok: true, data: undefined };
  } catch (error) {
    console.error('toggleRecurringTransaction:', error);
    return { ok: false, error: 'Gagal mengubah status' };
  }
}

export async function deleteRecurringTransaction(
  input: DeleteRecurringTransactionInput,
): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const parsed = deleteRecurringTransactionSchema.safeParse(input);

    if (!parsed.success) {
      return { ok: false, error: 'Data tidak valid' };
    }

    const { id } = parsed.data;

    const existing = await db.recurringTransaction.findFirst({
      where: { id, userId: user.id },
    });

    if (!existing) {
      return { ok: false, error: 'Transaksi berulang tidak ditemukan' };
    }

    await db.recurringTransaction.delete({
      where: { id },
    });

    revalidatePath('/recurring');
    return { ok: true, data: undefined };
  } catch (error) {
    console.error('deleteRecurringTransaction:', error);
    return { ok: false, error: 'Gagal menghapus transaksi berulang' };
  }
}
