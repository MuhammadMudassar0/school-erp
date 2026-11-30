import { z } from 'zod';
import { tenantIdSchema } from '../../../common/schemas/common.schema.js';

export const listStudentResultsSchema = z.object({
  tenantId: tenantIdSchema,
  studentId: z.string().min(1),
});

export type ListStudentResultsInput = z.infer<typeof listStudentResultsSchema>;
