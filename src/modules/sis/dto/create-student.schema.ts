import { z } from 'zod';
import { tenantIdSchema, prismaDateSchema } from '../../../common/schemas/common.schema.js';

export const createStudentSchema = z.object({
  tenantId: tenantIdSchema,
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  dateOfBirth: prismaDateSchema,
  classLabel: z.string().min(1),
  section: z.string().min(1).optional(),
  guardianName: z.string().min(1),
  guardianPhone: z.string().min(1),
});

export type CreateStudentInput = z.infer<typeof createStudentSchema>;
