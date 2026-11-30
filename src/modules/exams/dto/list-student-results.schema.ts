import { z } from 'zod';

export const listStudentResultsSchema = z.object({
  studentId: z.string().min(1),
});

export type ListStudentResultsInput = z.infer<typeof listStudentResultsSchema>;
