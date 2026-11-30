import { z } from 'zod';

export const updateStudentSchema = z
  .object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    section: z.string().min(1),
    guardianName: z.string().min(1),
    guardianPhone: z.string().min(1),
  })
  .partial();

export type UpdateStudentInput = z.infer<typeof updateStudentSchema>;
