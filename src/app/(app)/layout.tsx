import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { Sidebar } from '@/components/layout/sidebar';
import { Topbar } from '@/components/layout/topbar';
import { BottomNav } from '@/components/layout/bottom-nav';
import { CommandPaletteShell } from '@/components/shared/command-palette-shell';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session?.user) redirect('/login');

  return (
    <div className="min-h-dvh">
      <Sidebar />

      <div className="lg:pl-60">
        <Topbar
          user={{
            name: session.user.name,
            email: session.user.email,
            image: session.user.image ?? null,
          }}
        />

        {/* pb-32 memberi ruang untuk bottom nav + FAB di mobile */}
        <main className="mx-auto w-full max-w-[1400px] px-4 pb-32 pt-6 sm:px-6 lg:pb-12">
          {children}
        </main>
      </div>

      <CommandPaletteShell userId={session.user.id} />
      <BottomNav />
    </div>
  );
}
