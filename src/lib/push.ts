import 'server-only';

import { setVapidDetails, sendNotification } from 'web-push';

/**
 * Pengiriman Web Push untuk pengingat harian.
 *
 * Kunci VAPID dibaca dari environment:
 *  - NEXT_PUBLIC_VAPID_PUBLIC_KEY  → dipakai browser saat subscribe
 *  - VAPID_PRIVATE_KEY             → hanya di server, untuk menandatangani push
 *  - VAPID_SUBJECT                 → mailto: atau https:, opsional
 *
 * Kalau kunci belum diatur, fungsi `isPushConfigured()` mengembalikan false
 * sehingga UI bisa menampilkan pesan yang jelas alih-alih error misterius.
 */
export const VAPID_SUBJECT = process.env.VAPID_SUBJECT ?? 'mailto:admin@indratrackingmoney.app';

export function isPushConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
}

export function getVapidPublicKey(): string | null {
  return process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? null;
}

let configured = false;
function ensureVapid(): boolean {
  if (configured) return true;
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) return false;
  setVapidDetails(VAPID_SUBJECT, publicKey, privateKey);
  configured = true;
  return true;
}

export type PushPayload = {
  title: string;
  body: string;
  url?: string;
  tag?: string;
};

export type PushSendResult =
  | { ok: true }
  | { ok: false; statusCode?: number; gone: boolean; error: string };

/**
 * Kirim satu notifikasi ke satu subscription.
 *
 * `gone: true` berarti endpoint sudah tidak valid (410 Gone / 404) — baris
 * subscription sebaiknya dihapus dari database.
 */
export async function sendPushToSubscription(
  subscription: { endpoint: string; p256dh: string; auth: string },
  payload: PushPayload,
): Promise<PushSendResult> {
  if (!ensureVapid()) {
    return { ok: false, gone: false, error: 'VAPID belum dikonfigurasi' };
  }

  try {
    await sendNotification(
      {
        endpoint: subscription.endpoint,
        keys: { p256dh: subscription.p256dh, auth: subscription.auth },
      },
      JSON.stringify(payload),
      {
        TTL: 60 * 60 * 12, // simpan 12 jam kalau device sedang offline
        urgency: 'normal',
      },
    );
    return { ok: true };
  } catch (error) {
    const statusCode =
      typeof error === 'object' && error !== null && 'statusCode' in error
        ? Number((error as { statusCode?: number }).statusCode)
        : undefined;

    // 404/410 → subscription mati; 413 → payload terlalu besar
    const gone = statusCode === 404 || statusCode === 410;

    return {
      ok: false,
      statusCode,
      gone,
      error: error instanceof Error ? error.message : 'Gagal mengirim notifikasi',
    };
  }
}
