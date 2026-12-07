import 'server-only';

/**
 * Pengiriman email transaksional.
 *
 * Provider yang dipakai: Resend (HTTP API, tanpa dependency tambahan).
 * Kalau `RESEND_API_KEY` belum diisi:
 *  - di development, tautan reset ditulis ke log server supaya alur tetap bisa diuji
 *  - di production, error dicatat agar tidak menampilkan tautan sensitif ke user
 */
export async function sendPasswordResetEmail({
  to,
  name,
  url,
}: {
  to: string;
  name: string;
  url: string;
}): Promise<{ ok: boolean }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? 'IndraTrackingMoney <onboarding@resend.dev>';

  if (!apiKey) {
    if (process.env.NODE_ENV === 'production') {
      console.error(
        '[email] RESEND_API_KEY belum diatur — email reset password tidak terkirim.',
      );
    } else {
      console.info(`[email] Tautan reset untuk ${to}: ${url}`);
    }
    return { ok: false };
  }

  const safeName = escapeHtml(name || 'pengguna');
  const html = `
    <div style="font-family:ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#0f172a">
      <h1 style="font-size:18px;margin:0 0 12px">Reset password IndraTrackingMoney</h1>
      <p style="font-size:14px;line-height:1.6;margin:0 0 16px">
        Hai ${safeName}, kami menerima permintaan untuk mengatur ulang password akunmu.
        Klik tombol di bawah untuk membuat password baru.
      </p>
      <p style="margin:0 0 20px">
        <a href="${url}" style="display:inline-block;background:#0F766E;color:#fff;text-decoration:none;padding:11px 18px;border-radius:10px;font-size:14px;font-weight:600">
          Buat password baru
        </a>
      </p>
      <p style="font-size:12px;line-height:1.6;color:#64748b;margin:0 0 8px">
        Tautan berlaku 30 menit dan hanya bisa dipakai sekali. Kalau kamu tidak meminta reset,
        abaikan email ini — password lama tetap aman.
      </p>
      <p style="font-size:12px;color:#94a3b8;word-break:break-all;margin:0">${url}</p>
    </div>
  `;

  const plain = `Hai ${name || 'pengguna'},\n\nBuka tautan ini untuk membuat password baru (berlaku 30 menit):\n${url}\n\nKalau kamu tidak meminta reset, abaikan email ini.`;

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: 'Reset password IndraTrackingMoney',
        html,
        text: plain,
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      console.error('[email] gagal mengirim email reset', response.status, detail);
      return { ok: false };
    }

    return { ok: true };
  } catch (error) {
    console.error('[email] gagal menghubungi Resend', error);
    return { ok: false };
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Origin aplikasi untuk tautan di email.
 * Prioritas: env yang bukan localhost, lalu origin request (production),
 * lalu fallback env/localhost untuk pengembangan.
 */
export function resolveAppOrigin(request?: Request): string {
  const envUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, '');

  if (envUrl && !envUrl.includes('localhost')) return envUrl;

  if (request) {
    try {
      const origin = new URL(request.url).origin;
      if (!origin.includes('localhost')) return origin;
    } catch {
      // abaikan URL yang tidak valid
    }
  }

  return envUrl ?? 'http://localhost:3000';
}
