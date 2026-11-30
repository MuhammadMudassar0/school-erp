import { Injectable, Logger } from '@nestjs/common';
import type {
  NotificationProvider,
  NotificationSendRequest,
  NotificationSendResult,
} from './notification-provider.interface.js';

// No WhatsApp Business API / SMS gateway credentials exist yet, so this
// provider just logs the outbound message and reports success — enough to
// exercise the queue/status/retry machinery end to end before a real
// channel is wired in behind the same NotificationProvider interface.
// The sentinel phone number below always reports failure, so retry
// behavior has something real to test against without live credentials.
const ALWAYS_FAILS_PHONE = '+00000000000';

@Injectable()
export class ConsoleNotificationProvider implements NotificationProvider {
  private readonly logger = new Logger(ConsoleNotificationProvider.name);

  send(request: NotificationSendRequest): Promise<NotificationSendResult> {
    if (request.recipientPhone === ALWAYS_FAILS_PHONE) {
      return Promise.resolve({
        success: false,
        failureReason: 'Simulated delivery failure (sentinel test number)',
      });
    }

    this.logger.log(
      `[${request.channel}/${request.template}] -> ${request.recipientPhone}: ${JSON.stringify(request.payload)}`,
    );
    return Promise.resolve({ success: true });
  }
}
