import { z } from 'zod';
import { prismaDateSchema } from '../../../common/schemas/common.schema.js';
import { attendanceStatusEnum } from './attendance-status.enum.js';

export const listAttendanceSchema = z.object({
  studentId: z.string().min(1).optional(),
  subjectId: z.string().min(1).optional(),
  status: attendanceStatusEnum.optional(),
  from: prismaDateSchema.optional(),
  to: prismaDateSchema.optional(),
});

export type ListAttendanceInput = z.infer<typeof listAttendanceSchema>;
