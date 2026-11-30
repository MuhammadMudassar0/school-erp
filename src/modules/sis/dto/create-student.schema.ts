import { z } from 'zod';

export const createStudentSchema = z.object({
  tenantId: z.string().min(1),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  dateOfBirth: z.iso.date().transform((value) => new Date(value)),
  classLabel: z.string().min(1),
  section: z.string().min(1).optional(),
  guardianName: z.string().min(1),
  guardianPhone: z.string().min(1),
});

export type CreateStudentInput = z.infer<typeof createStudentSchema>;
