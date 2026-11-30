import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { NotificationsService } from './notifications.service.js';
import { sendNotificationSchema, type SendNotificationInput } from './dto/send-notification.schema.js';
import { listNotificationsSchema, type ListNotificationsInput } from './dto/list-notifications.schema.js';
import {
  updateDeliveryStatusSchema,
  type UpdateDeliveryStatusInput,
} from './dto/update-delivery-status.schema.js';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post()
  send(@Body({ schema: sendNotificationSchema }) body: SendNotificationInput) {
    return this.notificationsService.send(body);
  }

  @Get()
  findAll(@Query({ schema: listNotificationsSchema }) query: ListNotificationsInput) {
    return this.notificationsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.notificationsService.findOne(id);
  }

  @Post(':id/retry')
  retry(@Param('id') id: string) {
    return this.notificationsService.retry(id);
  }

  @Patch(':id/delivery-status')
  updateDeliveryStatus(
    @Param('id') id: string,
    @Body({ schema: updateDeliveryStatusSchema }) body: UpdateDeliveryStatusInput,
  ) {
    return this.notificationsService.updateDeliveryStatus(id, body);
  }
}
