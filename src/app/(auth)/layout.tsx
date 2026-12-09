import Link from 'next/link';
import { Check, Wallet } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-2">
      {/* Panel kiri: sampul buku kas */}
      <div className="ruled-paper relative hidden overflow-hidden bg-[#123f39] p-12 text-[#f7f4ed] lg:flex lg:flex-col lg:justify-between">
        <Link href="/" className="relative flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-md bg-[#f7f4ed]/15">
            <Wallet className="size-4" strokeWidth={1.75} />
          </span>
          <span className="text-base font-medium">IndraTrackingMoney</span>
        </Link>

        <div className="relative max-w-md">
          <h1 className="text-3xl font-medium leading-tight">
            Tahu ke mana uangmu pergi, tanpa ribet mencatat
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#f7f4ed]/75">
            Catat pengeluaran dalam hitungan detik, lihat ringkasan bulanan, dan dapat peringatan
            sebelum anggaran jebol.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-[#f7f4ed]/90">
            {[
              'Pencatatan cepat dengan dua isian',
              'Grafik arus kas dan kategori terbesar',
              'Anggaran bulanan dengan peringatan',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <Check className="size-4 shrink-0 text-[#9ec9bd]" strokeWidth={1.75} />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-[#f7f4ed]/60">
          Data keuanganmu tersimpan privat dan bisa diekspor kapan saja
        </p>
      </div>

      {/* Panel kanan: form */}
      <div className="flex min-h-dvh flex-col justify-center px-5 py-10 sm:px-8">
        <div className="mx-auto w-full max-w-sm">
          <Link href="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Wallet className="size-4" strokeWidth={1.75} />
            </span>
            <span className="text-base font-medium">IndraTrackingMoney</span>
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
}
