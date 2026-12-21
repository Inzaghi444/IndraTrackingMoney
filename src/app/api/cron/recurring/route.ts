import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getRecurringTransactionsDueToday } from '@/server/queries/recurring';
import { calculateNextOccurrence } from '@/lib/recurring';

/**
 * Cron job untuk generate transaksi dari recurring transactions.
 * 
 * Jalankan setiap hari jam 00:01 UTC (07:01 WIB).
 * 
 * Setup Vercel Cron:
 * 1. Tambahkan di vercel.json:
 *    {
 *      "crons": [{
 *        "path": "/api/cron/recurring",
 *        "schedule": "1 0 * * *"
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

    // Ambil today di timezone Asia/Jakarta (UTC+7)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    console.log(`[Recurring Cron] Running for date: ${today.toISOString()}`);

    // Ambil recurring transactions yang perlu di-generate hari ini
    const recurrings = await getRecurringTransactionsDueToday(today);

    console.log(`[Recurring Cron] Found ${recurrings.length} transactions to generate`);

    const results = {
      processed: 0,
      created: 0,
      skipped: 0,
      errors: [] as string[],
    };

    for (const recurring of recurrings) {
      results.processed++;

      try {
        // Validasi dompet & kategori masih aktif
        if (recurring.wallet.isArchived) {
          console.log(`[Recurring Cron] Skipping ${recurring.id}: wallet archived`);
          results.skipped++;
          continue;
        }

        if (recurring.type !== 'transfer' && recurring.category?.isArchived) {
          console.log(`[Recurring Cron] Skipping ${recurring.id}: category archived`);
          results.skipped++;
          continue;
        }

        if (recurring.type === 'transfer' && recurring.transferWallet?.isArchived) {
          console.log(`[Recurring Cron] Skipping ${recurring.id}: transfer wallet archived`);
          results.skipped++;
          continue;
        }

        // Buat transaksi baru
        await db.transaction.create({
          data: {
            userId: recurring.userId,
            type: recurring.type,
            amount: recurring.amount,
            walletId: recurring.walletId,
            categoryId: recurring.categoryId,
            transferWalletId: recurring.transferWalletId,
            occurredOn: recurring.nextOccurrence,
            description: recurring.description,
            note: recurring.note,
            recurringId: recurring.id, // Link ke recurring transaction
          },
        });

        // Hitung next occurrence berikutnya
        const nextOccurrence = calculateNextOccurrence(
          recurring.nextOccurrence,
          recurring.frequency,
          recurring.interval,
          recurring.dayOfMonth,
          recurring.dayOfWeek,
        );

        // Update recurring transaction
        await db.recurringTransaction.update({
          where: { id: recurring.id },
          data: {
            lastGenerated: recurring.nextOccurrence,
            nextOccurrence,
            // Kalau sudah melewati endDate, non-aktifkan
            isActive:
              recurring.endDate && nextOccurrence > recurring.endDate
                ? false
                : recurring.isActive,
          },
        });

        console.log(
          `[Recurring Cron] Created transaction for ${recurring.description}, next: ${nextOccurrence.toISOString()}`,
        );
        results.created++;
      } catch (error) {
        console.error(`[Recurring Cron] Error processing ${recurring.id}:`, error);
        results.errors.push(`${recurring.id}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    console.log(`[Recurring Cron] Done. Created: ${results.created}, Skipped: ${results.skipped}, Errors: ${results.errors.length}`);

    return NextResponse.json({
      success: true,
      date: today.toISOString(),
      results,
    });
  } catch (error) {
    console.error('[Recurring Cron] Fatal error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}

// Untuk testing lokal: http://localhost:3000/api/cron/recurring
export const dynamic = 'force-dynamic';
export const maxDuration = 60; // 60 detik max untuk Vercel Pro
