import { z } from 'zod';

export const listStudentsSchema = z.object({
  tenantId: z.string().min(1),
  classLabel: z.string().min(1).optional(),
  status: z.enum(['ACTIVE', 'GRADUATED', 'TRANSFERRED_OUT']).optional(),
});

export type ListStudentsInput = z.infer<typeof listStudentsSchema>;
