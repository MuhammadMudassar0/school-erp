import { z } from 'zod';

export const createItemSchema = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  unit: z.string().min(1),
  quantity: z.number().int().min(0).default(0),
});

export type CreateItemInput = z.infer<typeof createItemSchema>;
