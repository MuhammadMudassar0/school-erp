import { z } from 'zod';
import { tenantIdSchema } from '../../../common/schemas/common.schema.js';

export const USER_ROLE_VALUES = [
  'SUPER_ADMIN',
  'TRUST_ADMIN',
  'CAMPUS_ADMIN',
  'PRINCIPAL',
  'TEACHER',
  'ACCOUNTANT',
  'PARENT',
  'STUDENT',
] as const;

export const registerSchema = z.object({
  tenantId: tenantIdSchema,
  email: z.email(),
  password: z.string().min(8),
  role: z.enum(USER_ROLE_VALUES),
  phone: z.string().min(1).optional(),
  // STUDENT only: links this login to an existing Student record.
  studentId: z.string().min(1).optional(),
  // PARENT only: links this login to one or more existing Student records.
  childStudentIds: z.array(z.string().min(1)).optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
