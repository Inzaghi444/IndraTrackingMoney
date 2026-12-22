'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireUserAction } from '@/lib/session';
import { actionError, type ActionResult } from '@/lib/action-result';
import { dashboardLayoutSchema } from '@/lib/validators/dashboard';
import { DEFAULT_DASHBOARD_LAYOUT, parseDashboardLayout } from '@/lib/dashboard-layout';

/** Simpan urutan & visibilitas kartu dashboard milik user yang sedang login. */
export async function saveDashboardLayout(input: unknown): Promise<ActionResult> {
  const user = await requireUserAction();

  const parsed = dashboardLayoutSchema.safeParse(input);
  if (!parsed.success) {
    return actionError('Susunan dashboard tidak valid', parsed.error.flatten().fieldErrors);
  }

  // Normalisasi: buang duplikat, pertahankan urutan.
  const widgets = parseDashboardLayout(parsed.data.widgets);

  await db.user.update({
    where: { id: user.id },
    data: { dashboardLayout: widgets },
  });

  revalidatePath('/dashboard');
  return { ok: true, data: undefined };
}

/** Kembalikan dashboard ke susunan bawaan. */
export async function resetDashboardLayout(): Promise<ActionResult> {
  const user = await requireUserAction();

  await db.user.update({
    where: { id: user.id },
    data: { dashboardLayout: DEFAULT_DASHBOARD_LAYOUT },
  });

  revalidatePath('/dashboard');
  return { ok: true, data: undefined };
}
