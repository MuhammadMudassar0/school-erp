import { z } from 'zod';

export const createSubjectSchema = z.object({
  name: z.string().min(1),
  classLabel: z.string().min(1),
});

export type CreateSubjectInput = z.infer<typeof createSubjectSchema>;
