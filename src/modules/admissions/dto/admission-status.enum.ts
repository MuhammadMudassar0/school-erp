import { z } from 'zod';

export const admissionStatusEnum = z.enum(['APPLIED', 'WAITLISTED', 'OFFERED', 'ENROLLED', 'REJECTED']);
