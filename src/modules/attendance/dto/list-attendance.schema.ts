import { z } from 'zod';

export const listAttendanceSchema = z.object({
  tenantId: z.string().min(1),
  studentId: z.string().min(1).optional(),
  status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'LEAVE']).optional(),
  from: z.iso.date().transform((value) => new Date(value)).optional(),
  to: z.iso.date().transform((value) => new Date(value)).optional(),
});

export type ListAttendanceInput = z.infer<typeof listAttendanceSchema>;
