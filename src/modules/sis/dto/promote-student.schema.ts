import { z } from 'zod';

export const promoteStudentSchema = z.object({
  classLabel: z.string().min(1),
  section: z.string().min(1).optional(),
});

export type PromoteStudentInput = z.infer<typeof promoteStudentSchema>;
