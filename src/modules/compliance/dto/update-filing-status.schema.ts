import { z } from 'zod';

export const complianceFilingStatusEnum = z.enum(['PENDING', 'FILED', 'OVERDUE']);

export const updateFilingStatusSchema = z.object({
  status: complianceFilingStatusEnum,
});

export type UpdateFilingStatusInput = z.infer<typeof updateFilingStatusSchema>;
