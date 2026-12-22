/**
 * Kartu dashboard yang bisa diatur pengguna: urutan dan visibilitas.
 *
 * Disimpan di kolom `user.dashboard_layout` sebagai JSON array id, mis.
 *   ["summary", "cashflow", "categories", "budgets", "recent"]
 *
 * Id yang hilang berarti kartu disembunyikan; id yang tidak dikenal
 * (mis. dari versi lama) diabaikan. Null/kosong = susunan bawaan.
 */

export const DASHBOARD_WIDGETS = [
  {
    id: 'summary',
    label: 'Ringkasan angka',
    hint: 'Saldo, pemasukan, pengeluaran, sisa bulan ini',
  },
  {
    id: 'cashflow',
    label: 'Grafik arus kas',
    hint: 'Pemasukan vs pengeluaran 6 bulan terakhir',
  },
  {
    id: 'categories',
    label: 'Pengeluaran per kategori',
    hint: 'Lima kategori terbesar bulan ini',
  },
  {
    id: 'budgets',
    label: 'Anggaran bulan ini',
    hint: 'Anggaran yang paling mendekati batas',
  },
  {
    id: 'recent',
    label: 'Transaksi terbaru',
    hint: 'Lima transaksi terakhir',
  },
] as const;

export type DashboardWidgetId = (typeof DASHBOARD_WIDGETS)[number]['id'];

export const DEFAULT_DASHBOARD_LAYOUT: DashboardWidgetId[] = DASHBOARD_WIDGETS.map((w) => w.id);

const KNOWN_IDS = new Set<string>(DEFAULT_DASHBOARD_LAYOUT);

/**
 * Baca layout dari JSON kolom user → array id yang valid, tanpa duplikat.
 * Null / bentuk tak dikenal → susunan bawaan.
 */
export function parseDashboardLayout(raw: unknown): DashboardWidgetId[] {
  if (!Array.isArray(raw)) return DEFAULT_DASHBOARD_LAYOUT;

  const seen = new Set<string>();
  const out: DashboardWidgetId[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    if (!KNOWN_IDS.has(item) || seen.has(item)) continue;
    seen.add(item);
    out.push(item as DashboardWidgetId);
  }

  // Array kosong sengaja dianggap "semua disembunyikan" — bukan default.
  return out;
}

export function widgetLabel(id: DashboardWidgetId): string {
  return DASHBOARD_WIDGETS.find((w) => w.id === id)?.label ?? id;
}
