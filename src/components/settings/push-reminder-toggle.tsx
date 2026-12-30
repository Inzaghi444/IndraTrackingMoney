'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { BellRing, BellOff, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';

type Support = 'checking' | 'unsupported' | 'unconfigured' | 'denied' | 'granted' | 'default';

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const output = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) output[i] = raw.charCodeAt(i);
  return output;
}

export function PushReminderToggle({ vapidPublicKey }: { vapidPublicKey: string | null }) {
  const [support, setSupport] = useState<Support>('checking');
  const [enabled, setEnabled] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      if (
        typeof window === 'undefined' ||
        !('serviceWorker' in navigator) ||
        !('PushManager' in window) ||
        !('Notification' in window)
      ) {
        if (!cancelled) setSupport('unsupported');
        return;
      }

      if (!vapidPublicKey) {
        if (!cancelled) setSupport('unconfigured');
        return;
      }

      const permission = Notification.permission;
      if (!cancelled) setSupport(permission as Support);

      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        const subscription = await registration.pushManager.getSubscription();
        if (!cancelled) setEnabled(Boolean(subscription) && permission === 'granted');

        // Subscription yang sudah ada di browser mungkin milik sesi user lain;
        // daftarkan ulang ke akun yang sedang login.
        if (subscription && permission === 'granted') {
          const payload = subscription.toJSON();
          await fetch('/api/notifications/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              endpoint: payload.endpoint,
              keys: payload.keys,
            }),
          }).catch(() => {});
        }
      } catch {
        // service worker gagal didaftarkan — biarkan toggle nonaktif
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, [vapidPublicKey]);

  async function enable() {
    if (!vapidPublicKey) return;
    setPending(true);
    try {
      const permission = await Notification.requestPermission();
      setSupport(permission as Support);
      if (permission !== 'granted') {
        toast.error('Izin notifikasi ditolak. Aktifkan dari pengaturan browser.');
        return;
      }

      const registration = await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;

      const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
        }));

      const payload = subscription.toJSON();
      const response = await fetch('/api/notifications/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          endpoint: payload.endpoint,
          keys: payload.keys,
        }),
      });

      if (!response.ok) {
        toast.error('Gagal menyimpan pengingat. Coba lagi sebentar lagi.');
        return;
      }

      setEnabled(true);
      toast.success('Pengingat harian aktif. Kami kabari kalau kamu belum catat.');
    } catch {
      toast.error('Gagal mengaktifkan pengingat. Cek koneksi lalu coba lagi.');
    } finally {
      setPending(false);
    }
  }

  async function sendTest() {
    setPending(true);
    try {
      const response = await fetch('/api/notifications/test');
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        toast.error(data?.error ?? 'Gagal mengirim test notifikasi.');
        return;
      }

      toast.success(data?.message ?? 'Test notifikasi terkirim.');
    } catch {
      toast.error('Gagal mengirim test notifikasi. Cek koneksi lalu coba lagi.');
    } finally {
      setPending(false);
    }
  }

  async function disable() {
    setPending(true);
    try {
      const registration = await navigator.serviceWorker.getRegistration('/sw.js');
      const subscription = await registration?.pushManager.getSubscription();
      if (subscription) {
        await fetch('/api/notifications/subscribe', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        }).catch(() => {});
        await subscription.unsubscribe().catch(() => {});
      }
      setEnabled(false);
      toast.success('Pengingat harian dimatikan.');
    } catch {
      toast.error('Gagal mematikan pengingat. Coba lagi.');
    } finally {
      setPending(false);
    }
  }

  if (support === 'unconfigured') {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm">Pengingat harian</p>
          <p className="text-xs text-muted-foreground">
            Pengingat belum dikonfigurasi di server — lengkapi environment variable VAPID lalu
            deploy ulang.
          </p>
        </div>
        <BellOff className="size-5 text-muted-foreground" strokeWidth={1.75} />
      </div>
    );
  }

  if (support === 'unsupported') {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm">Pengingat harian</p>
          <p className="text-xs text-muted-foreground">
            Browser ini tidak mendukung notifikasi push. Coba Chrome, Edge, atau Safari terbaru.
          </p>
        </div>
        <BellOff className="size-5 text-muted-foreground" strokeWidth={1.75} />
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-sm">
          Pengingat harian
          <BellRing className="size-3.5 text-primary" strokeWidth={1.75} />
        </p>
        <p className="text-xs text-muted-foreground">
          Kirim notifikasi jam 20:00 WIB kalau kamu belum mencatat transaksi hari itu
        </p>
      </div>

      {support === 'denied' ? (
        <Button variant="outline" size="sm" disabled>
          Izin ditolak
        </Button>
      ) : (
        <div className="flex items-center gap-2">
          {pending && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
          <Switch
            checked={enabled}
            disabled={pending}
            onCheckedChange={(checked) => (checked ? enable() : disable())}
            aria-label="Aktifkan pengingat harian"
          />
          {enabled && (
            <Button
              variant="ghost"
              size="sm"
              onClick={sendTest}
              disabled={pending}
              className="text-xs"
            >
              Test
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
