import { z } from 'zod';

export const createRouteSchema = z.object({
  name: z.string().min(1),
  stops: z.array(z.string().min(1)).min(1),
});

export type CreateRouteInput = z.infer<typeof createRouteSchema>;
