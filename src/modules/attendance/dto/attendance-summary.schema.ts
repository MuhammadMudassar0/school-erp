import { z } from 'zod';
import { tenantIdSchema } from '../../../common/schemas/common.schema.js';

export const attendanceSummarySchema = z.object({
  tenantId: tenantIdSchema,
  studentId: z.string().min(1),
});

export type AttendanceSummaryInput = z.infer<typeof attendanceSummarySchema>;
