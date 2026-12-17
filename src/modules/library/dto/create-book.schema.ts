import { z } from 'zod';

export const createBookSchema = z.object({
  title: z.string().min(1),
  author: z.string().min(1),
  isbn: z.string().min(1).optional(),
  totalCopies: z.number().int().min(1),
});

export type CreateBookInput = z.infer<typeof createBookSchema>;
