import { headers } from 'next/headers';

import { auth } from '@/lib/auth';
import { getPresetRange, nowInAppTz, toDateString, type DatePreset } from '@/lib/dates';
import { toCsv } from '@/lib/csv';
import { parseSearch } from '@/lib/search';
import { listTransactionsForExport } from '@/server/queries/transactions';

export const dynamic = 'force-dynamic';

const PRESETS: DatePreset[] = ['today', '7d', '30d', 'this-month', 'last-month', 'all'];
const TYPES = ['income', 'expense', 'transfer'] as const;

const TYPE_LABEL: Record<string, string> = {
  income: 'pemasukan',
  expense: 'pengeluaran',
  transfer: 'transfer',
};

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return new Response('Unauthorized', { status: 401 });
  }

  const params = new URL(request.url).searchParams;

  const presetParam = params.get('preset') as DatePreset | null;
  const preset = presetParam && PRESETS.includes(presetParam) ? presetParam : 'this-month';
  const range = getPresetRange(preset);

  const typeParam = params.get('type');
  const type = TYPES.find((t) => t === typeParam);

  const rawQuery = params.get('q') ?? '';
  const parsed = rawQuery ? parseSearch(rawQuery) : {};

  const rows = await listTransactionsForExport(session.user.id, {
    search: parsed.text,
    minAmount: parsed.minAmount,
    maxAmount: parsed.maxAmount,
    type,
    categoryId: params.get('category') ?? undefined,
    walletId: params.get('wallet') ?? undefined,
    tag: params.get('tag') ?? undefined,
    startDate: range.start,
    endDate: range.end,
  });

  const csv = toCsv(
    ['Tanggal', 'Tipe', 'Deskripsi', 'Kategori', 'Dompet', 'Dompet Tujuan', 'Jumlah', 'Catatan', 'Tag'],
    rows.map((r) => [
      r.occurredOn,
      TYPE_LABEL[r.type] ?? r.type,
      r.description,
      r.categoryName,
      r.walletName,
      r.transferWalletName,
      r.amount,
      r.note,
      r.tags,
    ]),
  );

  const filename = `indratrackingmoney-transaksi-${toDateString(nowInAppTz())}.csv`;

  return new Response(`\uFEFF${csv}`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}
