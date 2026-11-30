import { z } from 'zod';
import { tenantIdSchema } from '../../../common/schemas/common.schema.js';

export const listStudentsSchema = z.object({
  tenantId: tenantIdSchema,
  classLabel: z.string().min(1).optional(),
  status: z.enum(['ACTIVE', 'GRADUATED', 'TRANSFERRED_OUT']).optional(),
});

export type ListStudentsInput = z.infer<typeof listStudentsSchema>;
