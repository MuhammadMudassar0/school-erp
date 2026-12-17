import { z } from 'zod';
import { prismaDateSchema } from '../../../common/schemas/common.schema.js';

export const createFilingSchema = z.object({
  title: z.string().min(1),
  province: z.string().min(1),
  dueDate: prismaDateSchema,
  notes: z.string().min(1).optional(),
});

export type CreateFilingInput = z.infer<typeof createFilingSchema>;
