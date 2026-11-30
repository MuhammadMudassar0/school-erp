import { z } from 'zod';

export const updateAdmissionStatusSchema = z.object({
  status: z.enum(['APPLIED', 'WAITLISTED', 'OFFERED', 'ENROLLED', 'REJECTED']),
});

export type UpdateAdmissionStatusInput = z.infer<typeof updateAdmissionStatusSchema>;
