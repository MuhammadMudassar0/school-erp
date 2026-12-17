import { z } from 'zod';

export const listItemsSchema = z.object({
  category: z.string().min(1).optional(),
});

export type ListItemsInput = z.infer<typeof listItemsSchema>;
