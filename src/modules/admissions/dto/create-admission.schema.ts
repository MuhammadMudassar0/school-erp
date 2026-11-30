import { z } from 'zod';
import { tenantIdSchema } from '../../../common/schemas/common.schema.js';

export const applicantSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  // Stored in the Admission.applicant Json blob, not a Prisma DateTime
  // column, so this stays a plain date string (no Date transform needed).
  dateOfBirth: z.iso.date(),
  classAppliedFor: z.string().min(1),
  guardianName: z.string().min(1),
  guardianPhone: z.string().min(1),
  quota: z.enum(['GENERAL', 'EWS', 'DG']).default('GENERAL'),
});

export const createAdmissionSchema = z.object({
  tenantId: tenantIdSchema,
  applicant: applicantSchema,
});

export type CreateAdmissionInput = z.infer<typeof createAdmissionSchema>;
