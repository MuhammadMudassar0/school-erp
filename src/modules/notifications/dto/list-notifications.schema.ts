import { z } from 'zod';
import { tenantIdSchema } from '../../../common/schemas/common.schema.js';
import { NOTIFICATION_CHANNEL_VALUES } from './notification-channel.enum.js';

const NOTIFICATION_STATUS_VALUES = ['QUEUED', 'SENT', 'DELIVERED', 'FAILED'] as const;

export const listNotificationsSchema = z.object({
  tenantId: tenantIdSchema,
  recipientPhone: z.string().min(1).optional(),
  channel: z.enum(NOTIFICATION_CHANNEL_VALUES).optional(),
  status: z.enum(NOTIFICATION_STATUS_VALUES).optional(),
});

export type ListNotificationsInput = z.infer<typeof listNotificationsSchema>;
