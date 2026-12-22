import 'server-only';

import { db } from '@/lib/db';
import {
  parseDashboardLayout,
  type DashboardWidgetId,
} from '@/lib/dashboard-layout';

/**
 * Layout dashboard milik user. Null di DB = susunan bawaan.
 * Toleran terhadap JSON rusak — selalu kembali ke susunan bawaan.
 */
export async function getDashboardLayout(userId: string): Promise<DashboardWidgetId[]> {
  const row = await db.user.findUnique({
    where: { id: userId },
    select: { dashboardLayout: true },
  });

  if (!row || row.dashboardLayout === null) {
    return parseDashboardLayout(null);
  }

  try {
    const parsed = typeof row.dashboardLayout === 'string'
      ? JSON.parse(row.dashboardLayout)
      : row.dashboardLayout;
    return parseDashboardLayout(parsed);
  } catch {
    return parseDashboardLayout(null);
  }
}
