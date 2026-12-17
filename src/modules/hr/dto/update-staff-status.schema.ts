import { z } from 'zod';
import { staffStatusEnum } from './staff-status.enum.js';

export const updateStaffStatusSchema = z.object({
  status: staffStatusEnum,
});

export type UpdateStaffStatusInput = z.infer<typeof updateStaffStatusSchema>;
