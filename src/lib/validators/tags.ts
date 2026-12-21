import { z } from 'zod';

/**
 * Nama tag: 1-40 karakter, tanpa pagar '#' dan tanpa spasi berlebih.
 * Huruf besar/kecil dinormalisasi jadi huruf kecil agar tidak ada
 * "Liburan" dan "liburan" yang berdampingan.
 */
export const tagNameSchema = z
  .string()
  .trim()
  .min(1, 'Nama tag wajib diisi')
  .max(40, 'Nama tag maksimal 40 karakter')
  .transform((s) => s.replace(/^#+/, '').replace(/\s+/g, ' ').trim())
  .refine((s) => s.length > 0, 'Nama tag wajib diisi');

export const createTagSchema = z.object({
  name: tagNameSchema,
});

export const renameTagSchema = z.object({
  id: z.string().min(1),
  name: tagNameSchema,
});

export const deleteTagSchema = z.object({
  id: z.string().min(1),
});

/** Ganti seluruh himpunan tag pada satu transaksi. */
export const setTransactionTagsSchema = z.object({
  transactionId: z.string().min(1),
  /** Nama tag yang sudah ada atau baru; akan dibuat otomatis bila belum ada. */
  tags: z.array(tagNameSchema).max(20, 'Maksimal 20 tag per transaksi'),
});

export type CreateTagInput = z.infer<typeof createTagSchema>;
export type RenameTagInput = z.infer<typeof renameTagSchema>;
export type DeleteTagInput = z.infer<typeof deleteTagSchema>;
export type SetTransactionTagsInput = z.infer<typeof setTransactionTagsSchema>;
