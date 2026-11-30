import { z } from 'zod';
import { tenantIdSchema } from '../../../common/schemas/common.schema.js';
import { admissionStatusEnum } from './admission-status.enum.js';

export const listAdmissionsSchema = z.object({
  tenantId: tenantIdSchema,
  status: admissionStatusEnum.optional(),
});

export type ListAdmissionsInput = z.infer<typeof listAdmissionsSchema>;
