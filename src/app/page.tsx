import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRight, Wallet } from 'lucide-react';
import { getSession } from '@/lib/session';
import { Button } from '@/components/ui/button';
import { HeroIllustration } from '@/components/marketing/hero-illustration';
import { RevealOnScroll } from '@/components/marketing/reveal-on-scroll';

const PREVIEW_ROWS = [
  { date: '1 Des', label: 'Gaji', amount: '+Rp 12.000.000', tone: 'income' },
  { date: '2 Des', label: 'Belanja bulanan', amount: '−Rp 850.000', tone: 'expense' },
  { date: '4 Des', label: 'Kopi & roti', amount: '−Rp 28.000', tone: 'expense' },
  { date: '6 Des', label: 'Konser', amount: '−Rp 275.000', tone: 'expense' },
] as const;

export default async function LandingPage() {
  const session = await getSession();
  if (session?.user) redirect('/dashboard');

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Wallet className="size-4" strokeWidth={2} />
          </span>
          <span className="text-sm font-semibold">IndraTrackingMoney</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-sm text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
          >
            Masuk
          </Link>
          <Button size="sm" asChild>
            <Link href="/register">Daftar</Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 pb-20 pt-10 sm:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div>
            <div className="mb-6 max-w-xs text-primary sm:max-w-sm">
              <HeroIllustration />
            </div>

            <h1 className="text-3xl font-semibold leading-tight tracking-[-0.02em] sm:text-4xl">
              Tahu ke mana uangmu pergi, tanpa ribet mencatat
            </h1>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
              Catat pengeluaran harian, pantau saldo, dan tinjau bulanmu di satu buku kas.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button size="lg" asChild>
                <Link href="/register">
                  Mulai
                  <ArrowRight className="size-4" strokeWidth={1.75} />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/login">Sudah punya akun</Link>
              </Button>
            </div>
          </div>

          {/* Pratinjau buku kas: angka nyata, bukan tangkapan layar palsu */}
          <RevealOnScroll delay={120}>
            <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_24px_64px_-40px_rgba(0,0,0,0.8)]">
              <div className="flex items-baseline justify-between border-b border-border pb-2.5">
                <span className="text-sm font-semibold">Buku kas</span>
                <span className="tabular text-[11px] text-muted-foreground">Desember 2026</span>
              </div>

              <ul className="stagger-children divide-y divide-border">
                {PREVIEW_ROWS.map((row, idx) => (
                  <li
                    key={row.label}
                    className="flex items-baseline gap-3 py-2.5 text-sm"
                    style={{ '--stagger-index': idx } as React.CSSProperties}
                  >
                    <span className="tabular w-11 shrink-0 text-[11px] text-muted-foreground">
                      {row.date}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{row.label}</span>
                    <span
                      className={`tabular shrink-0 text-xs ${
                        row.tone === 'income' ? 'text-income' : 'text-expense'
                      }`}
                    >
                      {row.amount}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-2 flex items-baseline justify-between border-t border-border pt-2.5">
                <span className="text-sm">Sisa bulan ini</span>
                <span className="tabular text-sm font-semibold">Rp 10.847.000</span>
              </div>
            </div>
          </RevealOnScroll>
        </div>

        <section className="mt-16 grid gap-6 border-t border-border pt-8 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-border">
          {[
            {
              title: 'Pencatatan cepat',
              body: 'Hanya nominal dan kategori. Tanggal terisi otomatis, deskripsi opsional.',
            },
            {
              title: 'Laporan otomatis',
              body: 'Grafik arus kas, kategori terbesar, dan perbandingan bulanan tanpa hitung manual.',
            },
            {
              title: 'Anggaran dan peringatan',
              body: 'Tetapkan batas pengeluaran dan dapat peringatan sebelum anggaran jebol.',
            },
          ].map(({ title, body }, i) => (
            <RevealOnScroll key={title} delay={i * 90} className="sm:px-6 sm:first:pl-0 sm:last:pr-0">
              <div>
                <span className="tabular text-[11px] text-muted-foreground">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <p className="mt-1.5 text-sm font-semibold">{title}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{body}</p>
              </div>
            </RevealOnScroll>
          ))}
        </section>
      </main>
    </div>
  );
}
