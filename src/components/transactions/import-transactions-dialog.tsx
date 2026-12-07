'use client';

import { useMemo, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  AlertTriangle,
  CheckCircle2,
  FileUp,
  Loader2,
  Upload,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { parseCsv } from '@/lib/csv';
import { formatRupiah } from '@/lib/money';
import { importTransactions } from '@/server/actions/import';
import type { ImportRowInput } from '@/lib/validators/import';

type Field =
  | 'date'
  | 'description'
  | 'amount'
  | 'debit'
  | 'credit'
  | 'type'
  | 'category'
  | 'wallet'
  | 'transferWallet'
  | 'note';

type Mapping = Record<Field, string>;

const EMPTY_MAPPING: Mapping = {
  date: '',
  description: '',
  amount: '',
  debit: '',
  credit: '',
  type: '',
  category: '',
  wallet: '',
  transferWallet: '',
  note: '',
};

const FIELDS: { field: Field; label: string; hint?: string }[] = [
  { field: 'date', label: 'Tanggal', hint: 'wajib' },
  { field: 'description', label: 'Deskripsi / keterangan', hint: 'wajib' },
  { field: 'amount', label: 'Nominal', hint: 'atau pakai kolom debit/kredit' },
  { field: 'debit', label: 'Debit (uang keluar)' },
  { field: 'credit', label: 'Kredit (uang masuk)' },
  { field: 'type', label: 'Tipe' },
  { field: 'category', label: 'Kategori' },
  { field: 'wallet', label: 'Dompet' },
  { field: 'transferWallet', label: 'Dompet tujuan (transfer)' },
  { field: 'note', label: 'Catatan' },
];

const ALIASES: Record<Field, string[]> = {
  date: [
    'tanggal',
    'tanggal transaksi',
    'tgl',
    'date',
    'waktu',
    'time',
    'transaction date',
    'posting date',
  ],
  description: [
    'deskripsi',
    'description',
    'keterangan',
    'uraian',
    'berita',
    'detail',
    'memo',
  ],
  amount: ['jumlah', 'amount', 'nominal', 'nilai', 'total', 'nominal (rp)', 'amount (idr)'],
  debit: ['debit', 'debit (rp)', 'pengeluaran', 'keluar', 'uang keluar', 'mutasi debit'],
  credit: ['kredit', 'credit', 'kredit (rp)', 'pemasukan', 'masuk', 'uang masuk', 'mutasi kredit'],
  type: ['tipe', 'type', 'jenis', 'transaction type', 'mutasi', 'db/cr'],
  category: ['kategori', 'category'],
  wallet: ['dompet', 'wallet', 'sumber dana', 'rekening', 'account', 'akun'],
  transferWallet: ['dompet tujuan', 'transfer ke', 'tujuan transfer', 'ke dompet'],
  note: ['catatan', 'note', 'notes', 'keterangan tambahan'],
};

const TYPE_LABELS: Record<string, string> = {
  income: 'Pemasukan',
  expense: 'Pengeluaran',
  transfer: 'Transfer',
};

type BuildResult = {
  valid: ImportRowInput[];
  invalid: { line: number; message: string }[];
};

export function ImportTransactionsDialog() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const [fileName, setFileName] = useState('');
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<Mapping>(EMPTY_MAPPING);
  const [defaultType, setDefaultType] = useState<'expense' | 'income'>('expense');
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [result, setResult] = useState<{
    imported: number;
    skipped: number;
    noCategory: number;
  } | null>(null);

  const built = useMemo(
    () => buildRows(headers, rawRows, mapping, defaultType),
    [headers, rawRows, mapping, defaultType],
  );

  const hasAmount = Boolean(mapping.amount || mapping.debit || mapping.credit);
  const canMap = Boolean(mapping.date && mapping.description && hasAmount);

  async function handleFile(file: File) {
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File terlalu besar. Maksimal 5 MB.');
      return;
    }

    const text = await file.text();
    const parsed = parseCsv(text);

    if (parsed.headers.length === 0 || parsed.rows.length === 0) {
      toast.error('File CSV kosong atau tidak punya baris data.');
      return;
    }
    if (parsed.rows.length > 5000) {
      toast.error('Maksimal 5000 baris per impor. Pecah file lalu coba lagi.');
      return;
    }

    setFileName(file.name);
    setHeaders(parsed.headers);
    setRawRows(parsed.rows);
    setMapping(autoMap(parsed.headers));
    setResult(null);
    if (fileRef.current) fileRef.current.value = '';
  }

  function reset() {
    setFileName('');
    setHeaders([]);
    setRawRows([]);
    setMapping(EMPTY_MAPPING);
    setDefaultType('expense');
    setSkipDuplicates(true);
    setResult(null);
  }

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) reset();
  }

  function handleSubmit() {
    if (built.valid.length === 0) {
      toast.error('Tidak ada baris valid untuk diimpor.');
      return;
    }

    startTransition(async () => {
      const response = await importTransactions({
        rows: built.valid,
        skipDuplicates,
      });

      if (!response.ok) {
        toast.error(response.error);
        return;
      }

      setResult(response.data);
      toast.success(`${response.data.imported} transaksi berhasil diimpor.`);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Upload className="size-4" />
          Impor
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Impor transaksi dari CSV</DialogTitle>
          <DialogDescription>
            Unggah mutasi bank atau file hasil ekspor IndraTrackingMoney. Kolom akan dipetakan
            otomatis — periksa dulu sebelum menyimpan.
          </DialogDescription>
        </DialogHeader>

        {result ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-income/30 bg-income-soft/40 p-3.5">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-income" />
              <div>
                <p className="text-sm font-semibold">{result.imported} transaksi diimpor</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {result.skipped > 0 && `${result.skipped} dilewati karena duplikat/tidak valid. `}
                  {result.noCategory > 0 &&
                    `${result.noCategory} memakai kategori cadangan "Lainnya".`}
                </p>
              </div>
            </div>
            <Button className="w-full" onClick={() => handleOpenChange(false)}>
              Selesai
            </Button>
          </div>
        ) : headers.length === 0 ? (
          <div className="space-y-3">
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border px-6 py-10 text-center transition hover:bg-secondary/40">
              <FileUp className="size-6 text-muted-foreground" />
              <span className="text-sm font-medium">Pilih file CSV</span>
              <span className="text-[11px] text-muted-foreground">
                Maksimal 5 MB / 5000 baris. Pemisah koma atau titik koma didukung.
              </span>
              <input
                ref={fileRef}
                type="file"
                accept=".csv,text/csv"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleFile(file);
                }}
              />
            </label>

            <div className="rounded-lg bg-secondary/60 p-3 text-[11px] leading-relaxed text-muted-foreground">
              <p className="font-medium text-foreground">Kolom yang dikenali</p>
              <p className="mt-1">
                Tanggal, deskripsi/keterangan, jumlah — atau kolom debit & kredit terpisah.
                Kategori dan dompet dicocokkan berdasarkan nama.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 rounded-lg bg-secondary/60 px-3 py-2">
              <p className="min-w-0 truncate text-xs">
                <span className="font-medium">{fileName}</span>
                <span className="text-muted-foreground"> · {rawRows.length} baris</span>
              </p>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  reset();
                  fileRef.current?.click();
                }}
              >
                Ganti file
              </Button>
            </div>

            <details open className="rounded-lg border border-border">
              <summary className="cursor-pointer px-3 py-2 text-xs font-medium">
                Pemetaan kolom
              </summary>
              <div className="grid gap-3 border-t border-border p-3 sm:grid-cols-2">
                {FIELDS.map(({ field, label, hint }) => (
                  <div key={field} className="space-y-1">
                    <Label className="text-[11px]">
                      {label}
                      {hint && <span className="ml-1 text-muted-foreground">({hint})</span>}
                    </Label>
                    <Select
                      value={mapping[field] || '__none__'}
                      onValueChange={(value) =>
                        setMapping((prev) => ({
                          ...prev,
                          [field]: value === '__none__' ? '' : value,
                        }))
                      }
                    >
                      <SelectTrigger size="sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__none__">— tidak dipakai —</SelectItem>
                        {headers.map((header) => (
                          <SelectItem key={header} value={header}>
                            {header}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>
            </details>

            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="w-full max-w-[220px] space-y-1">
                <Label className="text-[11px]">
                  Tipe default <span className="text-muted-foreground">(jika tidak ada kolom tipe)</span>
                </Label>
                <Select
                  value={defaultType}
                  onValueChange={(v) => setDefaultType(v as 'expense' | 'income')}
                >
                  <SelectTrigger size="sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="expense">Pengeluaran</SelectItem>
                    <SelectItem value="income">Pemasukan</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-3 text-[11px]">
                <span className="rounded-full bg-income-soft px-2 py-0.5 font-medium text-income">
                  {built.valid.length} valid
                </span>
                {built.invalid.length > 0 && (
                  <span className="rounded-full bg-expense-soft px-2 py-0.5 font-medium text-expense">
                    {built.invalid.length} dilewati
                  </span>
                )}
              </div>
            </div>

            {!canMap && (
              <p className="flex items-start gap-2 rounded-lg bg-warning-soft/50 p-2.5 text-[11px] text-warning">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                Petakan minimal kolom tanggal, deskripsi, dan nominal (atau debit/kredit).
              </p>
            )}

            {built.valid.length > 0 && (
              <div className="rounded-lg border border-border">
                <p className="border-b border-border px-3 py-2 text-[11px] font-medium">
                  Pratinjau 5 baris pertama
                </p>
                <ul className="divide-y divide-border">
                  {built.valid.slice(0, 5).map((row, i) => (
                    <li key={i} className="flex items-start justify-between gap-3 px-3 py-2">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium">{row.description}</p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {row.occurredOn} · {TYPE_LABELS[row.type] ?? row.type}
                          {row.categoryName ? ` · ${row.categoryName}` : ' · kategori "Lainnya"'}
                          {row.walletName ? ` · ${row.walletName}` : ' · dompet default'}
                        </p>
                      </div>
                      <span className="tabular shrink-0 text-xs font-medium">
                        {formatRupiah(row.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {built.invalid.length > 0 && (
              <details className="rounded-lg border border-destructive/30">
                <summary className="cursor-pointer px-3 py-2 text-[11px] font-medium text-destructive">
                  {built.invalid.length} baris tidak valid — lihat detail
                </summary>
                <ul className="space-y-1 border-t border-destructive/20 p-3">
                  {built.invalid.slice(0, 8).map((err) => (
                    <li key={err.line} className="text-[11px] text-muted-foreground">
                      Baris {err.line}: {err.message}
                    </li>
                  ))}
                  {built.invalid.length > 8 && (
                    <li className="text-[11px] text-muted-foreground">
                      …dan {built.invalid.length - 8} lainnya.
                    </li>
                  )}
                </ul>
              </details>
            )}

            <label className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
              <input
                type="checkbox"
                checked={skipDuplicates}
                onChange={(e) => setSkipDuplicates(e.target.checked)}
                className="mt-0.5"
              />
              Lewati duplikat (tanggal, deskripsi, dan nominal yang sama sudah ada)
            </label>

            <Button
              className="w-full"
              size="lg"
              disabled={pending || built.valid.length === 0}
              onClick={handleSubmit}
            >
              {pending && <Loader2 className="size-4 animate-spin" />}
              {pending
                ? 'Mengimpor...'
                : built.valid.length > 0
                  ? `Impor ${built.valid.length} transaksi`
                  : 'Tidak ada baris valid'}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function autoMap(headers: string[]): Mapping {
  const used = new Set<string>();
  const out: Mapping = { ...EMPTY_MAPPING };

  for (const [field, aliases] of Object.entries(ALIASES) as [Field, string[]][]) {
    const found = headers.find(
      (header) => !used.has(header) && aliases.includes(header.toLowerCase().trim()),
    );
    if (found) {
      out[field] = found;
      used.add(found);
    }
  }

  return out;
}

function buildRows(
  headers: string[],
  rows: string[][],
  mapping: Mapping,
  defaultType: 'expense' | 'income',
): BuildResult {
  const valid: ImportRowInput[] = [];
  const invalid: { line: number; message: string }[] = [];

  const indexOf = (field: Field) => {
    const header = mapping[field];
    return header ? headers.indexOf(header) : -1;
  };
  const indexes = Object.fromEntries(
    (Object.keys(EMPTY_MAPPING) as Field[]).map((field) => [field, indexOf(field)]),
  ) as Record<Field, number>;

  const cell = (row: string[], field: Field) => {
    const idx = indexes[field];
    return idx >= 0 ? (row[idx] ?? '').trim() : '';
  };

  rows.forEach((row, i) => {
    const line = i + 2; // +1 header, +1 index manusiawi

    const occurredOn = normalizeDate(cell(row, 'date'));
    if (!occurredOn) {
      invalid.push({ line, message: 'tanggal tidak terbaca' });
      return;
    }

    const description = cell(row, 'description');
    if (!description) {
      invalid.push({ line, message: 'deskripsi kosong' });
      return;
    }

    const typeCell = cell(row, 'type');
    let type = normalizeType(typeCell);

    const amountCell = parseAmount(cell(row, 'amount'));
    const debit = parseAmount(cell(row, 'debit'));
    const credit = parseAmount(cell(row, 'credit'));

    let amount = amountCell?.value ?? 0;

    if (!amount && debit?.value) {
      amount = debit.value;
      if (!type) type = 'expense';
    } else if (!amount && credit?.value) {
      amount = credit.value;
      if (!type) type = 'income';
    }

    if (!amount) {
      invalid.push({ line, message: 'nominal tidak terbaca' });
      return;
    }

    if (!type) {
      type = amountCell?.negative
        ? 'expense'
        : defaultType;
    }
    if (amountCell?.negative) type = 'expense';

    if (type === 'transfer' && !cell(row, 'transferWallet') && !mapping.transferWallet) {
      invalid.push({ line, message: 'transfer tanpa dompet tujuan' });
      return;
    }

    valid.push({
      occurredOn,
      type,
      description: description.slice(0, 255),
      amount,
      categoryName: type === 'transfer' ? null : cell(row, 'category') || null,
      walletName: cell(row, 'wallet') || null,
      transferWalletName: type === 'transfer' ? cell(row, 'transferWallet') || null : null,
      note: cell(row, 'note').slice(0, 1000) || null,
      line,
    });
  });

  return { valid, invalid };
}

function normalizeType(raw: string): 'income' | 'expense' | 'transfer' | null {
  const value = raw.toLowerCase().trim();
  if (!value) return null;
  if (['income', 'pemasukan', 'masuk', 'kredit', 'credit', 'cr', 'in'].includes(value)) {
    return 'income';
  }
  if (['expense', 'pengeluaran', 'keluar', 'debit', 'db', 'out'].includes(value)) {
    return 'expense';
  }
  if (['transfer', 'pindah', 'pemindahan'].includes(value)) return 'transfer';
  return null;
}

function parseAmount(raw: string): { value: number; negative: boolean } | null {
  const text = raw.trim();
  if (!text) return null;

  const negative = /^\(.*\)$/.test(text) || /^-/.test(text);
  const cleaned = text.replace(/[^\d,.-]/g, '');
  if (!cleaned) return null;

  const lastComma = cleaned.lastIndexOf(',');
  const lastDot = cleaned.lastIndexOf('.');

  let integerPart = cleaned;
  if (lastComma >= 0 && lastDot >= 0) {
    integerPart = cleaned.slice(0, Math.max(lastComma, lastDot));
  } else if (lastComma >= 0) {
    const decimals = cleaned.length - lastComma - 1;
    integerPart = decimals > 0 && decimals <= 2 ? cleaned.slice(0, lastComma) : cleaned.replace(/,/g, '');
  } else if (lastDot >= 0) {
    const decimals = cleaned.length - lastDot - 1;
    integerPart = decimals > 0 && decimals <= 2 ? cleaned.slice(0, lastDot) : cleaned.replace(/\./g, '');
  }

  const digits = integerPart.replace(/[^\d]/g, '');
  if (!digits) return null;

  const value = Number(digits);
  if (!Number.isFinite(value) || value <= 0) return null;

  return { value, negative };
}

function normalizeDate(raw: string): string | null {
  const text = raw.trim();
  if (!text) return null;

  const iso = text.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (iso) return toDate(Number(iso[1]), Number(iso[2]), Number(iso[3]));

  const dmy = text.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/);
  if (dmy) {
    let year = Number(dmy[3]);
    if (year < 100) year += 2000;
    return toDate(year, Number(dmy[2]), Number(dmy[1]));
  }

  // Excel serial date (mis. 45365)
  if (/^\d{5}$/.test(text)) {
    const serial = Number(text);
    if (serial > 20000 && serial < 60000) {
      const date = new Date(Date.UTC(1899, 11, 30) + serial * 86_400_000);
      return toDate(
        date.getUTCFullYear(),
        date.getUTCMonth() + 1,
        date.getUTCDate(),
      );
    }
  }

  const parsed = new Date(text);
  if (!Number.isNaN(parsed.getTime())) {
    return toDate(parsed.getFullYear(), parsed.getMonth() + 1, parsed.getDate());
  }

  return null;
}

function toDate(year: number, month: number, day: number): string | null {
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${year}-${pad(month)}-${pad(day)}`;
}
