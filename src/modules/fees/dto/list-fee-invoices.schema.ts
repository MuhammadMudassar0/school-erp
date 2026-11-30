import { z } from 'zod';
import { FEE_INVOICE_STATUS_VALUES } from './fee-invoice-status.enum.js';

export const listFeeInvoicesSchema = z.object({
  studentId: z.string().min(1).optional(),
  status: z.enum(FEE_INVOICE_STATUS_VALUES).optional(),
});

export type ListFeeInvoicesInput = z.infer<typeof listFeeInvoicesSchema>;
