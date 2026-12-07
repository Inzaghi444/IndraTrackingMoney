/**
 * Prewarm koneksi database saat server mulai.
 *
 * Neon memutus koneksi idle dan handshake pertama bisa ~1 detik. Dengan
 * memulai satu query di background saat boot, navigasi pertama pengguna
 * tidak menanggung biaya cold start tersebut.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;

  const { db } = await import('./lib/db');

  void db.$queryRaw`SELECT 1`
    .then(() => console.log('[db] koneksi siap'))
    .catch((error) => console.error('[db] prewarm gagal', error));
}
