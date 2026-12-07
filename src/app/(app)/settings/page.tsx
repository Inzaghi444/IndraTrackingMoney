import Link from 'next/link';
import { ArrowRight, Globe2, Wallet } from 'lucide-react';

import { requireUser } from '@/lib/session';
import { listWalletsWithBalance } from '@/server/queries/wallets';
import { formatRupiah } from '@/lib/money';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ProfileForm } from '@/components/settings/profile-form';
import { ChangePasswordDialog } from '@/components/settings/change-password-dialog';

export const metadata = { title: 'Pengaturan' };

export default async function SettingsPage() {
  const user = await requireUser();
  const wallets = await listWalletsWithBalance(user.id);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold tracking-tight sm:text-xl">Pengaturan</h1>
        <p className="text-xs text-muted-foreground sm:text-sm">
          Profil, keamanan akun, dan preferensi aplikasi.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profil</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ProfileForm initialName={user.name} />

          <div className="space-y-1 border-t border-border pt-3">
            <Row label="Email" value={user.email} />
            <p className="pt-1 text-[11px] leading-relaxed text-muted-foreground">
              Email dipakai untuk masuk dan menerima tautan reset password. Perubahan email belum
              didukung.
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
              <p className="text-sm font-medium">Password</p>
              <p className="text-xs text-muted-foreground">
                Minimal 8 karakter. Perangkat lain akan keluar setelah password diubah.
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
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <ul className="divide-y divide-border">
            {wallets.map((w) => (
              <li key={w.id} className="flex items-center gap-3 py-2.5">
                <span
                  className="flex size-9 items-center justify-center rounded-full"
                  style={{ backgroundColor: `${w.color}1F`, color: w.color }}
                  aria-hidden
                >
                  <Wallet className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-medium">{w.name}</span>
                    {w.isDefault && <Badge tone="primary">utama</Badge>}
                  </div>
                  <p className="truncate text-[11px] capitalize text-muted-foreground">
                    {w.type} · {w.transactionCount} transaksi
                  </p>
                </div>
                <span className="tabular shrink-0 text-sm font-medium">
                  {formatRupiah(w.balance)}
                </span>
              </li>
            ))}
          </ul>

          <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
            Tambah dompet baru, atur saldo awal, atau transfer antar dompet di halaman Dompet.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Preferensi</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          <Row label="Mata uang" value={user.currency ?? 'IDR'} />
          <Row label="Zona waktu" value={user.timezone ?? 'Asia/Jakarta'} />
          <Row label="Bahasa" value={user.locale ?? 'id-ID'} />
          <div className="mt-2 flex gap-2 rounded-lg bg-secondary/60 p-2.5 text-[11px] leading-relaxed text-muted-foreground">
            <Globe2 className="mt-0.5 size-3.5 shrink-0" />
            <p>
              Saat ini semua perhitungan memakai Rupiah dan zona waktu Asia/Jakarta agar tanggal
              transaksi konsisten. Pengaturan per akun akan tersedia bersama fitur multi-mata uang.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <span className="text-muted-foreground">{label}</span>
      <span className="truncate font-medium">{value}</span>
    </div>
  );
}
