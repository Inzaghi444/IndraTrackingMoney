import { z } from 'zod';

export const walletTypeSchema = z.enum(['cash', 'bank', 'ewallet', 'credit', 'investment']);

/**
 * Saldo awal dikirim sebagai string dari MoneyInput, tetapi server action
 * juga bisa menerima angka. Disimpan sebagai BIGINT rupiah penuh.
 */
const initialBalance = z
  .union([z.string(), z.number(), z.null()])
  .optional()
  .transform((v) => {
    if (v === null || v === undefined) return 0;
    return typeof v === 'number' ? v : Number(v.replace(/[^\d]/g, ''));
  })
  .refine((v) => Number.isFinite(v), 'Nominal tidak valid')
  .refine((v) => v >= 0, 'Saldo awal tidak boleh negatif')
  .refine((v) => v <= 999_999_999_999, 'Nominal terlalu besar')
  .transform((v) => Math.round(v));

export const createWalletSchema = z.object({
  name: z
    .string()
    .min(1, 'Nama dompet wajib diisi')
    .max(80, 'Nama maksimal 80 karakter')
    .transform((v) => v.trim()),
  type: walletTypeSchema.default('cash'),
  initialBalance,
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Warna harus format hex (#RRGGBB)')
    .default('#0F766E'),
  icon: z.string().min(1).max(50).default('wallet'),
});

export const updateWalletSchema = createWalletSchema.partial().and(
  z.object({ id: z.string().min(1) }),
);

export const walletIdSchema = z.object({ id: z.string().min(1) });

export type CreateWalletInput = z.input<typeof createWalletSchema>;
export type CreateWalletData = z.output<typeof createWalletSchema>;
