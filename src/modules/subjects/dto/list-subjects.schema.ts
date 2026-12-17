import { z } from 'zod';

export const listSubjectsSchema = z.object({
  classLabel: z.string().min(1).optional(),
});

export type ListSubjectsInput = z.infer<typeof listSubjectsSchema>;
