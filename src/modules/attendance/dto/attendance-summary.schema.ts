import { z } from 'zod';

export const attendanceSummarySchema = z.object({
  tenantId: z.string().min(1),
  studentId: z.string().min(1),
});

export type AttendanceSummaryInput = z.infer<typeof attendanceSummarySchema>;
