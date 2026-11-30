import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { findOrThrow } from '../../common/prisma/find-or-throw.js';
import { NotificationStatus } from '../../generated/prisma/enums.js';
import { NOTIFICATION_PROVIDER, type NotificationProvider } from './providers/notification-provider.interface.js';
import type { SendNotificationInput } from './dto/send-notification.schema.js';
import type { ListNotificationsInput } from './dto/list-notifications.schema.js';
import type { UpdateDeliveryStatusInput } from './dto/update-delivery-status.schema.js';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(NOTIFICATION_PROVIDER) private readonly provider: NotificationProvider,
  ) {}

  async send(input: SendNotificationInput) {
    const notification = await this.prisma.notification.create({
      data: {
        tenantId: input.tenantId,
        recipientPhone: input.recipientPhone,
        channel: input.channel,
        template: input.template,
        payload: input.payload,
      },
    });

    return this.attemptDelivery(notification.id);
  }

  retry(id: string) {
    return this.attemptDelivery(id);
  }

  findAll(query: ListNotificationsInput) {
    return this.prisma.notification.findMany({
      where: {
        tenantId: query.tenantId,
        ...(query.recipientPhone ? { recipientPhone: query.recipientPhone } : {}),
        ...(query.channel ? { channel: query.channel } : {}),
        ...(query.status ? { status: query.status } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  findOne(id: string) {
    return findOrThrow(
      () => this.prisma.notification.findUnique({ where: { id } }),
      `Notification ${id} not found`,
    );
  }

  // Simulates the delivery-status webhook a real WhatsApp Business API /
  // SMS gateway would call once the message actually reaches the device —
  // the console provider above can't know that, so this lets the rest of
  // the flow (status tracking, read receipts later) be exercised now.
  async updateDeliveryStatus(id: string, input: UpdateDeliveryStatusInput) {
    const notification = await this.findOne(id);
    if (notification.status !== NotificationStatus.SENT) {
      throw new BadRequestException(
        `Cannot set delivery status on a notification that is ${notification.status}, not SENT`,
      );
    }

    return this.prisma.notification.update({
      where: { id },
      data:
        input.status === 'DELIVERED'
          ? { status: NotificationStatus.DELIVERED, deliveredAt: new Date() }
          : { status: NotificationStatus.FAILED, failureReason: input.failureReason },
    });
  }

  private async attemptDelivery(id: string) {
    const notification = await this.findOne(id);
    const result = await this.provider.send({
      recipientPhone: notification.recipientPhone,
      channel: notification.channel,
      template: notification.template,
      payload: notification.payload as Record<string, unknown>,
    });

    return this.prisma.notification.update({
      where: { id },
      data: result.success
        ? { status: NotificationStatus.SENT, sentAt: new Date(), attempts: { increment: 1 } }
        : { status: NotificationStatus.FAILED, failureReason: result.failureReason, attempts: { increment: 1 } },
    });
  }
}
