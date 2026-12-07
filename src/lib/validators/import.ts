import { z } from 'zod';

const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal harus YYYY-MM-DD');

const optionalName = z
  .string()
  .trim()
  .max(80)
  .nullish()
  .transform((v) => (v ? v : null));

export const importRowSchema = z.object({
  occurredOn: dateString,
  type: z.enum(['income', 'expense', 'transfer']),
  description: z
    .string()
    .trim()
    .min(1, 'Deskripsi wajib diisi')
    .max(255, 'Deskripsi maksimal 255 karakter'),
  amount: z
    .number()
    .int('Nominal harus bilangan bulat')
    .positive('Nominal harus lebih dari 0')
    .max(999_999_999_999, 'Nominal terlalu besar'),
  categoryName: optionalName,
  walletName: optionalName,
  transferWalletName: optionalName,
  note: z
    .string()
    .trim()
    .max(1000, 'Catatan maksimal 1000 karakter')
    .nullish()
    .transform((v) => (v ? v : null)),
  /** Nomor baris asli di CSV, untuk pesan kesalahan. */
  line: z.number().int().optional(),
});

export const importTransactionsSchema = z.object({
  rows: z.array(importRowSchema).min(1, 'Tidak ada baris untuk diimpor').max(5000),
  skipDuplicates: z.boolean().default(true),
});

export type ImportRowInput = z.input<typeof importRowSchema>;
export type ImportTransactionsInput = z.input<typeof importTransactionsSchema>;
