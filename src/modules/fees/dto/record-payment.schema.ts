import { z } from 'zod';
import { PAYMENT_PROVIDER_VALUES } from './payment-provider.enum.js';

export const recordPaymentSchema = z.object({
  provider: z.enum(PAYMENT_PROVIDER_VALUES),
  providerRef: z.string().min(1).optional(),
  amount: z.number().positive(),
});

export type RecordPaymentInput = z.infer<typeof recordPaymentSchema>;
