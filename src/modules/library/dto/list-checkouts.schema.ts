import { z } from 'zod';

export const listCheckoutsSchema = z.object({
  studentId: z.string().min(1).optional(),
  bookId: z.string().min(1).optional(),
});

export type ListCheckoutsInput = z.infer<typeof listCheckoutsSchema>;
