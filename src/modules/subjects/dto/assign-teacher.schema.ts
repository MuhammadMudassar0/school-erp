import { z } from 'zod';

export const assignTeacherSchema = z.object({
  teacherId: z.string().min(1),
  subjectId: z.string().min(1),
  classLabel: z.string().min(1),
  section: z.string().min(1).optional(),
});

export type AssignTeacherInput = z.infer<typeof assignTeacherSchema>;
