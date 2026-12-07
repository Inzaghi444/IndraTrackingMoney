'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { requireUserAction } from '@/lib/session';
import { importTransactionsSchema } from '@/lib/validators/import';
import { actionError, type ActionResult } from '@/lib/action-result';
import { importTransactionsForUser } from '@/server/import-transactions';

/**
 * Impor transaksi dari CSV. Validasi per baris dilakukan di klien,
 * tetapi server tetap memvalidasi ulang sebelum insert.
 *
 * Duplikat dideteksi dari (tanggal, deskripsi, nominal) yang sama —
 * cukup untuk mencegah impor ulang file yang sama.
 */
export async function importTransactions(
  input: unknown,
): Promise<ActionResult<{ imported: number; skipped: number; noCategory: number }>> {
  const user = await requireUserAction();

  const parsed = importTransactionsSchema.safeParse(input);
  if (!parsed.success) {
    return actionError('Data impor tidak valid', z.flattenError(parsed.error).fieldErrors);
  }

  const { rows, skipDuplicates } = parsed.data;

  const result = await importTransactionsForUser(user.id, rows, { skipDuplicates });
  if (!result.ok) {
    return actionError(result.error);
  }

  const { imported, skipped, noCategory } = result;

  revalidatePath('/transactions');
  revalidatePath('/dashboard');
  revalidatePath('/reports');
  revalidatePath('/wallets');

  return { ok: true, data: { imported, skipped, noCategory } };
}
