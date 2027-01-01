import 'server-only';

/**
 * Retry helper untuk query database kritikal (session) yang bisa gagal
 * saat Neon cold start / pool sedang membuka koneksi baru.
 *
 * Hanya error koneksi yang di-retry — error validasi/logika langsung dilempar.
 * Backoff 1.5s × 1 retry supaya request tidak menggantung terlalu lama.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  context: string,
  maxRetries = 1,
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      const msg = String(error).toLowerCase();
      const isConnectionError =
        msg.includes('timeout') ||
        msg.includes('econnrefused') ||
        msg.includes('enotfound') ||
        msg.includes('connection terminated') ||
        msg.includes('connection');

      if (!isConnectionError || attempt === maxRetries) {
        console.error(`[${context}] gagal setelah ${attempt + 1} percobaan:`, error);
        throw error;
      }

      const delayMs = 1500;
      console.warn(`[${context}] percobaan ${attempt + 1} gagal, coba lagi dalam ${delayMs}ms...`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  throw lastError;
}
