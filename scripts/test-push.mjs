// Test kirim notifikasi push ke satu user (jalankan: npx tsx scripts/test-push.mjs <email>)
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { setVapidDetails, sendNotification } from 'web-push';
import { PrismaClient } from '../src/generated/prisma/client.js';

const email = process.argv[2];
if (!email) {
  console.error('Usage: npx tsx scripts/test-push.mjs <email>');
  process.exit(1);
}

const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;
if (!publicKey || !privateKey) {
  console.error('VAPID keys belum diatur di .env');
  process.exit(1);
}
setVapidDetails(
  process.env.VAPID_SUBJECT ?? 'mailto:admin@indratrackingmoney.app',
  publicKey,
  privateKey,
);

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const db = new PrismaClient({ adapter });

const user = await db.user.findUnique({
  where: { email },
  select: {
    name: true,
    pushSubscriptions: { select: { id: true, endpoint: true, p256dh: true, auth: true } },
  },
});

if (!user) {
  console.error(`User ${email} tidak ditemukan`);
  await db.$disconnect();
  process.exit(1);
}

if (user.pushSubscriptions.length === 0) {
  console.error(`User ${email} belum punya subscription (aktifkan di Pengaturan → Notifikasi)`);
  await db.$disconnect();
  process.exit(1);
}

console.log(`Kirim test push ke ${user.name} (${user.pushSubscriptions.length} subscription)...`);

for (const sub of user.pushSubscriptions) {
  try {
    await sendNotification(
      { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
      JSON.stringify({
        title: '🧪 Test Notifikasi',
        body: `Hai ${user.name}, ini test push dari script lokal. Kalau kamu baca ini, berarti Web Push bekerja!`,
        url: '/dashboard',
        tag: 'test-push',
      }),
      { TTL: 3600 },
    );
    console.log(`✓ Terkirim ke ${sub.endpoint.slice(0, 60)}...`);
  } catch (error) {
    const statusCode = error?.statusCode;
    console.error(`✗ Gagal: ${error?.message ?? error} (${statusCode || 'no code'})`);
    if (statusCode === 404 || statusCode === 410) {
      await db.pushSubscription.delete({ where: { id: sub.id } }).catch(() => {});
      console.log('  → Subscription mati, sudah dihapus dari database.');
    }
  }
}

await db.$disconnect();
