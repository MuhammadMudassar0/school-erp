import { Module } from '@nestjs/common';
import { NotificationsService } from './notifications.service.js';
import { NotificationsController } from './notifications.controller.js';
import { NOTIFICATION_PROVIDER } from './providers/notification-provider.interface.js';
import { ConsoleNotificationProvider } from './providers/console-notification.provider.js';

@Module({
  providers: [
    NotificationsService,
    { provide: NOTIFICATION_PROVIDER, useClass: ConsoleNotificationProvider },
  ],
  controllers: [NotificationsController],
})
export class NotificationsModule {}
