'use client';

import { useEffect, useState } from 'react';
import { Download, Share, Smartphone, CheckCircle2 } from 'lucide-react';

import { Button } from '@/components/ui/button';

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

function isStandaloneNow(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIosDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) && !('MSStream' in window);
}

/**
 * Kartu "Pasang aplikasi" di Settings.
 * - Chromium (Android/Desktop): tombol install memakai event beforeinstallprompt.
 * - iOS Safari: tampilkan instruksi Share → Add to Home Screen.
 * - Sudah terpasang (standalone): tampilkan status terpasang.
 */
export function InstallAppCard() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(isStandaloneNow);
  const [isIos] = useState(isIosDevice);

  useEffect(() => {
    function onBeforeInstallPrompt(event: Event) {
      event.preventDefault();
      setPromptEvent(event as BeforeInstallPromptEvent);
    }

    function onInstalled() {
      setInstalled(true);
      setPromptEvent(null);
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  async function install() {
    if (!promptEvent) return;
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === 'accepted') {
      setInstalled(true);
      setPromptEvent(null);
    }
  }

  if (installed) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <CheckCircle2 className="size-4 text-income" strokeWidth={1.75} />
        Aplikasi sudah terpasang di perangkat ini
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-sm">
          <Smartphone className="size-4 text-primary" strokeWidth={1.75} />
          Pasang di perangkat
        </p>
        <p className="text-xs text-muted-foreground">
          {isIos
            ? 'Di Safari: ketuk ikon Bagikan lalu pilih "Tambah ke Layar Utama".'
            : 'Buka seperti aplikasi biasa — tanpa browser, lebih cepat, ada ikon di layar utama.'}
        </p>
      </div>

      {isIos ? (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs text-muted-foreground">
          <Share className="size-3.5" strokeWidth={1.75} />
          Bagikan
        </span>
      ) : promptEvent ? (
        <Button size="sm" onClick={install}>
          <Download className="size-4" strokeWidth={1.75} />
          Pasang
        </Button>
      ) : (
        <span className="text-[11px] text-muted-foreground">
          Buka menu browser → Install app
        </span>
      )}
    </div>
  );
}
