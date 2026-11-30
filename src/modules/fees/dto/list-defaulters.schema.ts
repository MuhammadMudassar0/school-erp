import { z } from 'zod';
import { tenantIdSchema } from '../../../common/schemas/common.schema.js';

export const listDefaultersSchema = z.object({
  tenantId: tenantIdSchema,
});

export type ListDefaultersInput = z.infer<typeof listDefaultersSchema>;
