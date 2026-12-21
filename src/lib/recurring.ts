import type { RecurringFrequency } from '@/generated/prisma/client';

/**
 * Hitung tanggal occurrence berikutnya berdasarkan frequency dan interval.
 * 
 * @param current - Tanggal occurrence saat ini
 * @param frequency - Frekuensi (daily/weekly/monthly/yearly)
 * @param interval - Setiap N periode (default 1)
 * @param dayOfMonth - Untuk monthly: tanggal dalam bulan (1-31)
 * @param dayOfWeek - Untuk weekly: hari dalam minggu (0=Minggu, 6=Sabtu)
 */
export function calculateNextOccurrence(
  current: Date,
  frequency: RecurringFrequency,
  interval = 1,
  dayOfMonth?: number | null,
  dayOfWeek?: number | null,
): Date {
  const next = new Date(current);
  next.setHours(0, 0, 0, 0);

  switch (frequency) {
    case 'daily':
      next.setDate(next.getDate() + interval);
      break;

    case 'weekly': {
      // Tambah interval minggu
      next.setDate(next.getDate() + interval * 7);
      
      // Kalau ada dayOfWeek, adjust ke hari yang diminta
      if (dayOfWeek !== null && dayOfWeek !== undefined) {
        const currentDay = next.getDay();
        const diff = dayOfWeek - currentDay;
        if (diff !== 0) {
          next.setDate(next.getDate() + (diff < 0 ? diff + 7 : diff));
        }
      }
      break;
    }

    case 'monthly': {
      // Tambah interval bulan
      next.setMonth(next.getMonth() + interval);
      
      // Kalau ada dayOfMonth, set tanggal
      if (dayOfMonth !== null && dayOfMonth !== undefined) {
        // Handle edge case: 31 Januari → 28/29 Februari
        const lastDayOfMonth = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
        next.setDate(Math.min(dayOfMonth, lastDayOfMonth));
      }
      break;
    }

    case 'yearly':
      next.setFullYear(next.getFullYear() + interval);
      break;
  }

  return next;
}

/**
 * Format frequency untuk ditampilkan ke user.
 * Contoh: "Setiap hari", "Setiap 2 minggu", "Setiap bulan tanggal 25"
 */
export function formatRecurringSchedule(
  frequency: RecurringFrequency,
  interval: number,
  dayOfMonth?: number | null,
  dayOfWeek?: number | null,
): string {
  switch (frequency) {
    case 'daily':
      return interval === 1 ? 'Setiap hari' : `Setiap ${interval} hari`;

    case 'weekly': {
      const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
      const dayText = dayOfWeek !== null && dayOfWeek !== undefined ? ` (${days[dayOfWeek]})` : '';
      return interval === 1 ? `Setiap minggu${dayText}` : `Setiap ${interval} minggu${dayText}`;
    }

    case 'monthly': {
      const dateText = dayOfMonth ? ` tanggal ${dayOfMonth}` : '';
      return interval === 1 ? `Setiap bulan${dateText}` : `Setiap ${interval} bulan${dateText}`;
    }

    case 'yearly':
      return interval === 1 ? 'Setiap tahun' : `Setiap ${interval} tahun`;

    default:
      return 'Tidak diketahui';
  }
}

/**
 * Validasi apakah dayOfMonth/dayOfWeek sesuai dengan frequency.
 */
export function validateRecurringSchedule(
  frequency: RecurringFrequency,
  dayOfMonth?: number | null,
  dayOfWeek?: number | null,
): { valid: boolean; error?: string } {
  if (frequency === 'monthly' && dayOfMonth !== null && dayOfMonth !== undefined) {
    if (dayOfMonth < 1 || dayOfMonth > 31) {
      return { valid: false, error: 'Tanggal harus antara 1-31' };
    }
  }

  if (frequency === 'weekly' && dayOfWeek !== null && dayOfWeek !== undefined) {
    if (dayOfWeek < 0 || dayOfWeek > 6) {
      return { valid: false, error: 'Hari minggu harus antara 0-6' };
    }
  }

  return { valid: true };
}
