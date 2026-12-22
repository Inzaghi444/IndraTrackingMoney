import { z } from 'zod';
import { DASHBOARD_WIDGETS } from '@/lib/dashboard-layout';

const ids = DASHBOARD_WIDGETS.map((w) => w.id) as [string, ...string[]];

export const dashboardLayoutSchema = z.object({
  /** Urutan id kartu yang ditampilkan. Boleh kosong (semua disembunyikan). */
  widgets: z.array(z.enum(ids)).max(DASHBOARD_WIDGETS.length),
});

export type DashboardLayoutInput = z.infer<typeof dashboardLayoutSchema>;
