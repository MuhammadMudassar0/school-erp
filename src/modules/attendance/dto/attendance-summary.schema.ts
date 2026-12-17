import { z } from 'zod';

export const attendanceSummarySchema = z.object({
  // Optional: a STUDENT/PARENT caller without one gets their own (or their
  // child's) summary; any other role must pass one explicitly.
  studentId: z.string().min(1).optional(),
  subjectId: z.string().min(1).optional(),
});

export type AttendanceSummaryInput = z.infer<typeof attendanceSummarySchema>;
