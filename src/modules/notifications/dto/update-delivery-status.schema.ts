import { z } from 'zod';

export const updateDeliveryStatusSchema = z.object({
  status: z.enum(['DELIVERED', 'FAILED']),
  failureReason: z.string().min(1).optional(),
});

export type UpdateDeliveryStatusInput = z.infer<typeof updateDeliveryStatusSchema>;
