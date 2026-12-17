import { z } from 'zod';
import { complianceFilingStatusEnum } from './update-filing-status.schema.js';

export const listFilingsSchema = z.object({
  province: z.string().min(1).optional(),
  status: complianceFilingStatusEnum.optional(),
});

export type ListFilingsInput = z.infer<typeof listFilingsSchema>;
