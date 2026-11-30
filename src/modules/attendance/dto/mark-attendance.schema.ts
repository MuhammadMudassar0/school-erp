import { z } from 'zod';
import { tenantIdSchema, prismaDateSchema } from '../../../common/schemas/common.schema.js';
import { attendanceStatusEnum } from './attendance-status.enum.js';

export const capturedByEnum = z.enum(['biometric', 'rfid', 'qr', 'manual', 'facial']);

export const markAttendanceSchema = z.object({
  tenantId: tenantIdSchema,
  studentId: z.string().min(1),
  date: prismaDateSchema,
  status: attendanceStatusEnum,
  capturedBy: capturedByEnum,
});

export type MarkAttendanceInput = z.infer<typeof markAttendanceSchema>;
