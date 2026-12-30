import { headers } from 'next/headers';
import { NextResponse } from 'next/server';

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { sendPushToSubscription } from '@/lib/push';

export const dynamic = 'force-dynamic';

/**
 * Endpoint test: kirim notifikasi push ke user yang sedang login.
 * GET /api/notifications/test
 */
export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const subscriptions = await db.pushSubscription.findMany({
    where: { userId: session.user.id },
    select: { id: true, endpoint: true, p256dh: true, auth: true },
  });

  if (subscriptions.length === 0) {
    return NextResponse.json(
      { error: 'Tidak ada subscription. Aktifkan Pengingat harian di Pengaturan.' },
      { status: 400 },
    );
  }

  const results = { sent: 0, failed: 0, removed: 0 };

  for (const sub of subscriptions) {
    const result = await sendPushToSubscription(sub, {
      title: '🧪 Test Notifikasi',
      body: `Hai ${session.user.name}, ini test push dari web. Kalau kamu baca ini, Web Push bekerja!`,
      url: '/dashboard',
      tag: 'test-push',
    });

    if (result.ok) {
      results.sent++;
    } else {
      results.failed++;
      if (result.gone) {
        await db.pushSubscription.delete({ where: { id: sub.id } }).catch(() => {});
        results.removed++;
      }
    }
  }

  return NextResponse.json({
    ok: true,
    message: `Test push terkirim ke ${results.sent} dari ${subscriptions.length} subscription.`,
    results,
  });
}
