import { z } from 'zod';
import { prismaDateSchema } from '../../../common/schemas/common.schema.js';

export const createStaffSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  designation: z.string().min(1),
  department: z.string().min(1),
  phone: z.string().min(1),
  email: z.email().optional(),
  joinDate: prismaDateSchema,
});

export type CreateStaffInput = z.infer<typeof createStaffSchema>;
