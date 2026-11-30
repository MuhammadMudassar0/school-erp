import { z } from 'zod';

export const capturedByEnum = z.enum(['biometric', 'rfid', 'qr', 'manual', 'facial']);

export const markAttendanceSchema = z.object({
  tenantId: z.string().min(1),
  studentId: z.string().min(1),
  date: z.iso.date().transform((value) => new Date(value)),
  status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'LEAVE']),
  capturedBy: capturedByEnum,
});

export type MarkAttendanceInput = z.infer<typeof markAttendanceSchema>;
