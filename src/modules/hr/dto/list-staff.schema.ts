import { z } from 'zod';
import { staffStatusEnum } from './staff-status.enum.js';

export const listStaffSchema = z.object({
  department: z.string().min(1).optional(),
  status: staffStatusEnum.optional(),
});

export type ListStaffInput = z.infer<typeof listStaffSchema>;
