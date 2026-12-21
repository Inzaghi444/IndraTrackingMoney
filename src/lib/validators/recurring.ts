import { z } from 'zod';

const recurringFrequency = z.enum(['daily', 'weekly', 'monthly', 'yearly']);

export const createRecurringTransactionSchema = z
  .object({
    type: z.enum(['income', 'expense', 'transfer']),
    amount: z.string().min(1, 'Nominal wajib diisi'),
    walletId: z.string().min(1, 'Pilih dompet'),
    categoryId: z.string().optional(),
    transferWalletId: z.string().optional(),
    description: z.string().min(1, 'Deskripsi wajib diisi').max(255),
    note: z.string().optional(),
    frequency: recurringFrequency,
    interval: z.coerce.number().int().min(1).max(100),
    dayOfMonth: z.coerce.number().int().min(1).max(31).optional(),
    dayOfWeek: z.coerce.number().int().min(0).max(6).optional(),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  })
  .refine(
    (data) => {
      if (data.type === 'transfer') {
        return !!data.transferWalletId && data.transferWalletId !== data.walletId;
      }
      return true;
    },
    { message: 'Transfer harus ke dompet yang berbeda', path: ['transferWalletId'] },
  )
  .refine(
    (data) => {
      if (data.type !== 'transfer') {
        return !!data.categoryId;
      }
      return true;
    },
    { message: 'Pilih kategori', path: ['categoryId'] },
  )
  .refine(
    (data) => {
      if (data.endDate) {
        return new Date(data.endDate) >= new Date(data.startDate);
      }
      return true;
    },
    { message: 'Tanggal akhir tidak boleh sebelum tanggal mulai', path: ['endDate'] },
  );

export const updateRecurringTransactionSchema = createRecurringTransactionSchema.extend({
  id: z.string().min(1),
});

export const toggleRecurringTransactionSchema = z.object({
  id: z.string().min(1),
  isActive: z.boolean(),
});

export const deleteRecurringTransactionSchema = z.object({
  id: z.string().min(1),
});

export type CreateRecurringTransactionInput = z.infer<typeof createRecurringTransactionSchema>;
export type UpdateRecurringTransactionInput = z.infer<typeof updateRecurringTransactionSchema>;
export type ToggleRecurringTransactionInput = z.infer<typeof toggleRecurringTransactionSchema>;
export type DeleteRecurringTransactionInput = z.infer<typeof deleteRecurringTransactionSchema>;
