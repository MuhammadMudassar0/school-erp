import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { NotificationsService } from './notifications.service.js';
import { Roles } from '../../common/auth/roles.decorator.js';
import { RolesGuard } from '../../common/auth/roles.guard.js';
import { sendNotificationSchema, type SendNotificationInput } from './dto/send-notification.schema.js';
import { listNotificationsSchema, type ListNotificationsInput } from './dto/list-notifications.schema.js';
import {
  updateDeliveryStatusSchema,
  type UpdateDeliveryStatusInput,
} from './dto/update-delivery-status.schema.js';
import type { User } from '../../generated/prisma/client.js';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('TEACHER', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN')
  send(@CurrentUser() user: User, @Body({ schema: sendNotificationSchema }) body: SendNotificationInput) {
    return this.notificationsService.send(user.tenantId, body);
  }

  @Get()
  findAll(@CurrentUser() user: User, @Query({ schema: listNotificationsSchema }) query: ListNotificationsInput) {
    return this.notificationsService.findAll(user.tenantId, query);
  }

  @Get(':id')
  findOne(@CurrentUser() user: User, @Param('id') id: string) {
    return this.notificationsService.findOne(user.tenantId, id);
  }

  @Post(':id/retry')
  @UseGuards(RolesGuard)
  @Roles('TEACHER', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN')
  retry(@CurrentUser() user: User, @Param('id') id: string) {
    return this.notificationsService.retry(user.tenantId, id);
  }

  @Patch(':id/delivery-status')
  updateDeliveryStatus(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body({ schema: updateDeliveryStatusSchema }) body: UpdateDeliveryStatusInput,
  ) {
    return this.notificationsService.updateDeliveryStatus(user.tenantId, id, body);
  }
}
