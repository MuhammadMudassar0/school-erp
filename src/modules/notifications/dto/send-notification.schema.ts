import { z } from 'zod';
import { NOTIFICATION_CHANNEL_VALUES } from './notification-channel.enum.js';
import { NOTIFICATION_TEMPLATE_VALUES } from './notification-template.enum.js';

export const sendNotificationSchema = z.object({
  recipientPhone: z.string().min(1),
  channel: z.enum(NOTIFICATION_CHANNEL_VALUES),
  template: z.enum(NOTIFICATION_TEMPLATE_VALUES),
  payload: z.record(z.string(), z.string()).default({}),
});

export type SendNotificationInput = z.infer<typeof sendNotificationSchema>;
