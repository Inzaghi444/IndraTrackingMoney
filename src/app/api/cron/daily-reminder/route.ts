import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendPushToSubscription, isPushConfigured } from '@/lib/push';
import { getUsersWithoutTransactionToday } from '@/server/queries/reminders';

/**
 * Cron job untuk kirim pengingat harian via Web Push.
 *
 * Jalankan setiap hari jam 17:00 WIB (10:00 UTC).
 *
 * Setup Vercel Cron:
 * 1. Tambahkan di vercel.json:
 *    {
 *      "crons": [{
 *        "path": "/api/cron/daily-reminder",
 *        "schedule": "0 10 * * *"
 *      }]
 *    }
 *
 * 2. Set environment variable CRON_SECRET di Vercel dashboard
 * 3. Panggil endpoint ini dengan header Authorization: Bearer {CRON_SECRET}
 */
export async function GET(request: NextRequest) {
  try {
    // Verifikasi cron secret
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');

    if (token !== process.env.CRON_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Cek konfigurasi VAPID
    if (!isPushConfigured()) {
      console.warn('[Daily Reminder] VAPID belum dikonfigurasi — tidak ada notifikasi dikirim');
      return NextResponse.json({
        success: false,
        error: 'VAPID keys belum diatur',
      });
    }

    console.log('[Daily Reminder] Running...');

    // Ambil user yang belum mencatat hari ini
    const candidates = await getUsersWithoutTransactionToday();

    console.log(`[Daily Reminder] Found ${candidates.length} users without transaction today`);

    const results = {
      processed: 0,
      sent: 0,
      failed: 0,
      subscriptionsRemoved: 0,
      errors: [] as string[],
    };

    for (const user of candidates) {
      results.processed++;

      for (const sub of user.subscriptions) {
        const result = await sendPushToSubscription(sub, {
          title: 'Jangan lupa catat pengeluaranmu',
          body: `Hai ${user.name.split(' ')[0]}, hari ini kamu belum mencatat transaksi. Yuk buka IndraTrackingMoney!`,
          url: '/dashboard',
          tag: 'daily-reminder',
        });

        if (result.ok) {
          results.sent++;
          console.log(`[Daily Reminder] Sent to ${user.name} (${sub.endpoint.slice(0, 50)}...)`);
        } else {
          results.failed++;

          // Subscription mati → hapus dari database
          if (result.gone) {
            await db.pushSubscription.delete({ where: { id: sub.id } }).catch(() => {});
            results.subscriptionsRemoved++;
            console.log(`[Daily Reminder] Removed dead subscription ${sub.id}`);
          } else {
            console.error(
              `[Daily Reminder] Failed for ${user.name}:`,
              result.statusCode,
              result.error,
            );
            results.errors.push(`${user.name}: ${result.error}`);
          }
        }
      }
    }

    console.log(
      `[Daily Reminder] Done. Sent: ${results.sent}, Failed: ${results.failed}, Removed: ${results.subscriptionsRemoved}`,
    );

    return NextResponse.json({
      success: true,
      results,
    });
  } catch (error) {
    console.error('[Daily Reminder] Fatal error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}

// Untuk testing lokal: http://localhost:3000/api/cron/daily-reminder
export const dynamic = 'force-dynamic';
export const maxDuration = 60; // 60 detik max untuk Vercel Pro
