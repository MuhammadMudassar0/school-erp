import { z } from 'zod';

export const stockMovementReasonEnum = z.enum(['PURCHASE', 'ISSUE', 'RETURN', 'ADJUSTMENT', 'DAMAGE']);

export const recordStockMovementSchema = z.object({
  delta: z.number().int().refine((value) => value !== 0, 'delta must not be zero'),
  reason: stockMovementReasonEnum,
  notes: z.string().min(1).optional(),
});

export type RecordStockMovementInput = z.infer<typeof recordStockMovementSchema>;
