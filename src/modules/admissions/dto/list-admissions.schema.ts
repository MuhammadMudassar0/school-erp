import { z } from 'zod';
import { admissionStatusEnum } from './admission-status.enum.js';

export const listAdmissionsSchema = z.object({
  status: admissionStatusEnum.optional(),
});

export type ListAdmissionsInput = z.infer<typeof listAdmissionsSchema>;
