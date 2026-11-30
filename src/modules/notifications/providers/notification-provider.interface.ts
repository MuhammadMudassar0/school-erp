import type { NotificationChannel, NotificationTemplate } from '../../../generated/prisma/enums.js';

export interface NotificationSendRequest {
  recipientPhone: string;
  channel: NotificationChannel;
  template: NotificationTemplate;
  payload: Record<string, unknown>;
}

export interface NotificationSendResult {
  success: boolean;
  failureReason?: string;
}

// Swap this for a real WhatsApp Business API / SMS gateway client later —
// everything else in this module only depends on this interface, never on
// a specific vendor's SDK, so that swap is a one-file change.
export interface NotificationProvider {
  send(request: NotificationSendRequest): Promise<NotificationSendResult>;
}

export const NOTIFICATION_PROVIDER = Symbol('NOTIFICATION_PROVIDER');
