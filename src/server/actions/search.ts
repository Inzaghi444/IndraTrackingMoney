'use server';

import { requireUser } from '@/lib/session';
import {
  searchTransactionsForPalette,
  type PaletteTransaction,
} from '@/server/queries/transactions';

export async function searchTransactionsAction(
  query: string,
): Promise<{ ok: true; data: PaletteTransaction[] } | { ok: false; error: string }> {
  try {
    const user = await requireUser();
    const trimmed = query.trim();
    if (!trimmed) return { ok: true, data: [] };

    const data = await searchTransactionsForPalette(user.id, trimmed, 8);
    return { ok: true, data };
  } catch (error) {
    console.error('searchTransactionsAction:', error);
    return { ok: false, error: 'Gagal mencari transaksi' };
  }
}
