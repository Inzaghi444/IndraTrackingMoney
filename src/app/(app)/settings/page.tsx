import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

import { requireUser } from '@/lib/session';
import { listWalletsWithBalance } from '@/server/queries/wallets';
import { formatRupiah } from '@/lib/money';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { WalletIcon } from '@/components/wallets/wallet-icon';
import { ProfileForm } from '@/components/settings/profile-form';
import { AvatarUploader } from '@/components/settings/avatar-uploader';
import { ChangePasswordDialog } from '@/components/settings/change-password-dialog';
import { PushReminderToggle } from '@/components/settings/push-reminder-toggle';
import { InstallAppCard } from '@/components/settings/install-app-card';

export const metadata = { title: 'Pengaturan' };

const WALLET_TYPE: Record<string, string> = {
  cash: 'Tunai',
  bank: 'Bank',
  ewallet: 'E-wallet',
  credit: 'Kartu kredit',
  investment: 'Investasi',
};

export default async function SettingsPage() {
  const user = await requireUser();
  const wallets = await listWalletsWithBalance(user.id);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold sm:text-xl">Pengaturan</h1>
        <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
          Profil, keamanan, dan preferensi
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profil</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <AvatarUploader currentImage={user.image ?? null} name={user.name} />
          <ProfileForm initialName={user.name} />

          <div className="space-y-2 border-t border-border pt-3">
            <Row label="Email" value={user.email} />
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Email dipakai untuk masuk dan menerima tautan reset password
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Keamanan</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm">Password</p>
              <p className="text-xs text-muted-foreground">
                Minimal 8 karakter. Perangkat lain keluar setelah password diubah
              </p>
            </div>
            <ChangePasswordDialog />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between gap-2">
          <CardTitle>Dompet</CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/wallets">
              Kelola
              <ChevronRight className="size-4" strokeWidth={1.75} />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <ul className="divide-y divide-border">
            {wallets.map((w) => (
              <li key={w.id} className="flex items-center gap-3 py-2.5">
                <WalletIcon icon={w.icon} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-1.5">
                    <span className="truncate text-sm">{w.name}</span>
                    {w.isDefault && (
                      <span className="text-[11px] text-muted-foreground">utama</span>
                    )}
                  </div>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {WALLET_TYPE[w.type] ?? w.type} · {w.transactionCount} transaksi
                  </p>
                </div>
                <span className="tabular shrink-0 text-sm">{formatRupiah(w.balance)}</span>
              </li>
            ))}
          </ul>

          <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
            Tambah dompet, atur saldo awal, atau transfer antar dompet di halaman Dompet
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Aplikasi</CardTitle>
        </CardHeader>
        <CardContent>
          <InstallAppCard />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notifikasi</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <PushReminderToggle vapidPublicKey={process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? null} />
          <p className="border-t border-border pt-3 text-[11px] leading-relaxed text-muted-foreground">
            Pengingat hanya dikirim ke perangkat ini setelah kamu mengizinkan notifikasi.
            Bisa dimatikan kapan saja.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Preferensi</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1.5 text-sm">
          <Row label="Mata uang" value={user.currency ?? 'IDR'} mono />
          <Row label="Zona waktu" value={user.timezone ?? 'Asia/Jakarta'} mono />
          <Row label="Bahasa" value={user.locale ?? 'id-ID'} mono />
          <p className="pt-2 text-[11px] leading-relaxed text-muted-foreground">
            Semua perhitungan memakai Rupiah dan zona waktu Asia/Jakarta agar tanggal transaksi
            konsisten
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className={mono ? 'tabular truncate' : 'truncate'}>{value}</span>
    </div>
  );
}
