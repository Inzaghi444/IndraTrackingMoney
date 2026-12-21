import 'server-only';
import { listRecentTransactionsForPalette } from '@/server/queries/transactions';
import { CommandPalette } from '@/components/shared/command-palette';

/**
 * Command palette sisi server: mengambil transaksi terbaru sebelum
 * dikirim ke komponen client. Pencarian penuh tetap server-side lewat action.
 */
export async function CommandPaletteShell({ userId }: { userId: string }) {
  const recent = await listRecentTransactionsForPalette(userId, 6);
  return <CommandPalette recentTransactions={recent} />;
}
