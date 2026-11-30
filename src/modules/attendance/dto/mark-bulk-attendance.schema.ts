import { z } from 'zod';
import { capturedByEnum } from './mark-attendance.schema.js';

export const markBulkAttendanceSchema = z.object({
  tenantId: z.string().min(1),
  date: z.iso.date().transform((value) => new Date(value)),
  capturedBy: capturedByEnum,
  records: z
    .array(
      z.object({
        studentId: z.string().min(1),
        status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'LEAVE']),
      }),
    )
    .min(1),
});

export type MarkBulkAttendanceInput = z.infer<typeof markBulkAttendanceSchema>;
