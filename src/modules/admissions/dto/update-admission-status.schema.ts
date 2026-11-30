import { z } from 'zod';
import { admissionStatusEnum } from './admission-status.enum.js';

export const updateAdmissionStatusSchema = z.object({
  status: admissionStatusEnum,
});

export type UpdateAdmissionStatusInput = z.infer<typeof updateAdmissionStatusSchema>;
