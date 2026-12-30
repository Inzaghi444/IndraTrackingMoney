import Link from 'next/link';
import { Check, Wallet } from 'lucide-react';
import { AuthPanelIllustration } from '@/components/marketing/auth-panel-illustration';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-2">
      {/* Panel kiri: sampul buku kas (Dark Fintech — panel lime, tinta gelap) */}
      <div className="ruled-paper relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <Link href="/" className="relative flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-full bg-primary-foreground/15">
            <Wallet className="size-4" strokeWidth={2} />
          </span>
          <span className="text-base font-semibold">IndraTrackingMoney</span>
        </Link>

        <div className="relative flex flex-col gap-6">
          <AuthPanelIllustration className="opacity-90" />
          <div className="max-w-md">
            <h1 className="text-3xl font-semibold leading-tight tracking-[-0.02em]">
              Tahu ke mana uangmu pergi, tanpa ribet mencatat
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-primary-foreground/75">
              Catat pengeluaran dalam hitungan detik, lihat ringkasan bulanan, dan dapat peringatan
              sebelum anggaran jebol.
            </p>
            <ul className="stagger-children mt-8 space-y-3 text-sm text-primary-foreground/90">
              {[
                'Pencatatan cepat dengan dua isian',
                'Grafik arus kas dan kategori terbesar',
                'Anggaran bulanan dengan peringatan',
              ].map((item, idx) => (
                <li
                  key={item}
                  className="flex items-center gap-2.5"
                  style={{ '--stagger-index': idx + 3 } as React.CSSProperties}
                >
                  <Check className="size-4 shrink-0 text-primary-foreground" strokeWidth={2} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="relative text-xs text-primary-foreground/60">
          Data keuanganmu tersimpan privat dan bisa diekspor kapan saja
        </p>
      </div>

      {/* Panel kanan: form */}
      <div className="flex min-h-dvh flex-col justify-center px-5 py-10 sm:px-8">
        <div className="animate-fade-in mx-auto w-full max-w-sm">
          <Link href="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Wallet className="size-4" strokeWidth={2} />
            </span>
            <span className="text-base font-semibold">IndraTrackingMoney</span>
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
}
