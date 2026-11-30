import { z } from 'zod';
import { prismaDateSchema } from '../../../common/schemas/common.schema.js';

export const createFeeInvoiceSchema = z.object({
  studentId: z.string().min(1),
  amount: z.number().positive(),
  dueDate: prismaDateSchema,
});

export type CreateFeeInvoiceInput = z.infer<typeof createFeeInvoiceSchema>;
