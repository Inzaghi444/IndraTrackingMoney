import 'server-only';

import { Prisma } from '@/generated/prisma/client';
import { db } from '@/lib/db';

export type WalletWithBalance = {
  id: string;
  name: string;
  type: string;
  color: string;
  icon: string;
  isDefault: boolean;
  isArchived: boolean;
  initialBalance: number;
  balance: number;
  transactionCount: number;
};

/**
 * Saldo per wallet dihitung di SQL, bukan di JS.
 * Satu query untuk semua wallet.
 *
 * Transfer dihitung dua arah: mengurangi dompet asal dan menambah dompet
 * tujuan, sehingga total saldo semua dompet tetap konsisten.
 */
export async function listWalletsWithBalance(
  userId: string,
  options: { includeArchived?: boolean } = {},
): Promise<WalletWithBalance[]> {
  const archivedFilter = options.includeArchived
    ? Prisma.empty
    : Prisma.sql`AND w.is_archived = false`;

  const rows = await db.$queryRaw<
    {
      id: string;
      name: string;
      type: string;
      color: string;
      icon: string;
      is_default: boolean;
      is_archived: boolean;
      initial_balance: bigint;
      balance: bigint;
      transaction_count: bigint;
    }[]
  >`
    SELECT
      w.id, w.name, w.type::text AS type, w.color, w.icon,
      w.is_default, w.is_archived,
      w.initial_balance,
      w.initial_balance
        + COALESCE((
            SELECT SUM(t.amount) FROM transactions t
            WHERE t.wallet_id = w.id AND t.type = 'income' AND t.deleted_at IS NULL
          ), 0)
        - COALESCE((
            SELECT SUM(t.amount) FROM transactions t
            WHERE t.wallet_id = w.id AND t.type = 'expense' AND t.deleted_at IS NULL
          ), 0)
        - COALESCE((
            SELECT SUM(t.amount) FROM transactions t
            WHERE t.wallet_id = w.id AND t.type = 'transfer' AND t.deleted_at IS NULL
          ), 0)
        + COALESCE((
            SELECT SUM(t.amount) FROM transactions t
            WHERE t.transfer_wallet_id = w.id AND t.type = 'transfer' AND t.deleted_at IS NULL
          ), 0) AS balance,
      (
        SELECT COUNT(*) FROM transactions t
        WHERE t.wallet_id = w.id AND t.deleted_at IS NULL
      ) AS transaction_count
    FROM wallets w
    WHERE w.user_id = ${userId} ${archivedFilter}
    ORDER BY w.is_archived ASC, w.is_default DESC, w.sort_order ASC, w.created_at ASC
  `;

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    type: r.type,
    color: r.color,
    icon: r.icon,
    isDefault: r.is_default,
    isArchived: r.is_archived,
    initialBalance: Number(r.initial_balance),
    balance: Number(r.balance),
    transactionCount: Number(r.transaction_count),
  }));
}

/** Wallet default user (dipakai sebagai nilai awal form transaksi) */
export async function getDefaultWallet(userId: string) {
  const wallet =
    (await db.wallet.findFirst({
      where: { userId, isArchived: false, isDefault: true },
      select: { id: true, name: true },
    })) ??
    (await db.wallet.findFirst({
      where: { userId, isArchived: false },
      select: { id: true, name: true },
      orderBy: { createdAt: 'asc' },
    }));

  return wallet;
}
