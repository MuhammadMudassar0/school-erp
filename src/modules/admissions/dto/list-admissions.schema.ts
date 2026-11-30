import { z } from 'zod';

export const listAdmissionsSchema = z.object({
  tenantId: z.string().min(1),
  status: z.enum(['APPLIED', 'WAITLISTED', 'OFFERED', 'ENROLLED', 'REJECTED']).optional(),
});

export type ListAdmissionsInput = z.infer<typeof listAdmissionsSchema>;
