import { z } from 'zod';
import { tenantIdSchema } from '../../../common/schemas/common.schema.js';
import { EXAM_SCHEME_VALUES } from './exam-scheme.enum.js';

export const createExamSchema = z
  .object({
    tenantId: tenantIdSchema,
    name: z.string().min(1),
    board: z.string().min(1),
    scheme: z.enum(EXAM_SCHEME_VALUES).default('LOCAL_BOARD'),
    totalMarks: z.number().positive().optional(),
  })
  .refine((data) => data.scheme !== 'LOCAL_BOARD' || data.totalMarks !== undefined, {
    message: 'totalMarks is required for a LOCAL_BOARD exam',
    path: ['totalMarks'],
  });

export type CreateExamInput = z.infer<typeof createExamSchema>;
