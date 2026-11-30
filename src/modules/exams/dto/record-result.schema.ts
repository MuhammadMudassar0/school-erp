import { z } from 'zod';

export const O_A_LEVEL_GRADES = ['A*', 'A', 'B', 'C', 'D', 'E'] as const;

export const recordResultSchema = z
  .object({
    studentId: z.string().min(1),
    marks: z.number().min(0).optional(),
    letterGrade: z.enum(O_A_LEVEL_GRADES).optional(),
  })
  .refine((data) => (data.marks !== undefined) !== (data.letterGrade !== undefined), {
    message: 'Provide exactly one of marks or letterGrade',
  });

export type RecordResultInput = z.infer<typeof recordResultSchema>;
