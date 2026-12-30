import 'server-only';

import { db } from '@/lib/db';
import { APP_TIMEZONE, nowInAppTz, toDateString, fromDateString } from '@/lib/dates';

/**
 * Query untuk pengingat harian:
 * cari user yang punya subscription aktif tapi belum mencatat transaksi hari ini.
 */

export type ReminderCandidate = {
  userId: string;
  name: string;
  timezone: string;
  subscriptions: { id: string; endpoint: string; p256dh: string; auth: string }[];
};

/**
 * Daftar user yang perlu diingatkan.
 *
 * Kriteria:
 *  - punya minimal satu push subscription
 *  - TIDAK punya transaksi (belum dihapus) dengan occurredOn = hari ini
 *
 * "Hari ini" dihitung per timezone user (default Asia/Jakarta).
 */
export async function getUsersWithoutTransactionToday(): Promise<ReminderCandidate[]> {
  const users = await db.user.findMany({
    where: { pushSubscriptions: { some: {} } },
    select: {
      id: true,
      name: true,
      timezone: true,
      pushSubscriptions: {
        select: { id: true, endpoint: true, p256dh: true, auth: true },
      },
    },
  });

  if (users.length === 0) return [];

  const todayByTz = new Map<string, Date>();
  for (const user of users) {
    const tz = user.timezone || APP_TIMEZONE;
    if (!todayByTz.has(tz)) {
      todayByTz.set(tz, fromDateString(toDateString(nowInAppTz(tz))));
    }
  }

  // Satu query untuk semua user: ambil userId yang SUDAH catat per tanggal
  const candidates: ReminderCandidate[] = [];

  for (const user of users) {
    const tz = user.timezone || APP_TIMEZONE;
    const today = todayByTz.get(tz)!;

    const hasTransaction = await db.transaction.findFirst({
      where: {
        userId: user.id,
        occurredOn: today,
        deletedAt: null,
      },
      select: { id: true },
    });

    if (hasTransaction) continue;

    candidates.push({
      userId: user.id,
      name: user.name,
      timezone: tz,
      subscriptions: user.pushSubscriptions,
    });
  }

  return candidates;
}
