import { z } from 'zod';
import { prismaDateSchema } from '../../../common/schemas/common.schema.js';

export const checkoutBookSchema = z.object({
  bookId: z.string().min(1),
  studentId: z.string().min(1),
  dueDate: prismaDateSchema,
});

export type CheckoutBookInput = z.infer<typeof checkoutBookSchema>;
