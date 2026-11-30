import { z } from 'zod';
import { tenantIdSchema } from '../../../common/schemas/common.schema.js';

export const listExamsSchema = z.object({
  tenantId: tenantIdSchema,
});

export type ListExamsInput = z.infer<typeof listExamsSchema>;
