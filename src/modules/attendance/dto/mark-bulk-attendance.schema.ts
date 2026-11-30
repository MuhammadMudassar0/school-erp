import { z } from 'zod';
import { tenantIdSchema, prismaDateSchema } from '../../../common/schemas/common.schema.js';
import { attendanceStatusEnum } from './attendance-status.enum.js';
import { capturedByEnum } from './mark-attendance.schema.js';

export const markBulkAttendanceSchema = z.object({
  tenantId: tenantIdSchema,
  date: prismaDateSchema,
  capturedBy: capturedByEnum,
  records: z
    .array(
      z.object({
        studentId: z.string().min(1),
        status: attendanceStatusEnum,
      }),
    )
    .min(1),
});

export type MarkBulkAttendanceInput = z.infer<typeof markBulkAttendanceSchema>;
