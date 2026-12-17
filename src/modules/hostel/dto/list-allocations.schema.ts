import { z } from 'zod';

export const listAllocationsSchema = z.object({
  studentId: z.string().min(1).optional(),
  roomId: z.string().min(1).optional(),
});

export type ListAllocationsInput = z.infer<typeof listAllocationsSchema>;
