import { z } from 'zod';
import { prismaDateSchema } from '../../../common/schemas/common.schema.js';
import { attendanceStatusEnum } from './attendance-status.enum.js';

export const capturedByEnum = z.enum(['biometric', 'rfid', 'qr', 'manual', 'facial']);

export const markAttendanceSchema = z.object({
  studentId: z.string().min(1),
  subjectId: z.string().min(1),
  date: prismaDateSchema,
  status: attendanceStatusEnum,
  capturedBy: capturedByEnum,
});

export type MarkAttendanceInput = z.infer<typeof markAttendanceSchema>;
