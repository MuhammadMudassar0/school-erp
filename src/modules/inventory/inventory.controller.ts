import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { InventoryService } from './inventory.service.js';
import { Roles } from '../../common/auth/roles.decorator.js';
import { RolesGuard } from '../../common/auth/roles.guard.js';
import { createItemSchema, type CreateItemInput } from './dto/create-item.schema.js';
import { listItemsSchema, type ListItemsInput } from './dto/list-items.schema.js';
import {
  recordStockMovementSchema,
  type RecordStockMovementInput,
} from './dto/record-stock-movement.schema.js';
import type { User } from '../../generated/prisma/client.js';

// Internal operations data — no STUDENT/PARENT access.
@Controller('inventory')
@UseGuards(RolesGuard)
@Roles('PRINCIPAL', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Post('items')
  create(@CurrentUser() user: User, @Body({ schema: createItemSchema }) body: CreateItemInput) {
    return this.inventoryService.create(user.tenantId, body);
  }

  @Get('items')
  findAll(@CurrentUser() user: User, @Query({ schema: listItemsSchema }) query: ListItemsInput) {
    return this.inventoryService.findAll(user.tenantId, query);
  }

  @Get('items/:id')
  findOne(@CurrentUser() user: User, @Param('id') id: string) {
    return this.inventoryService.findOne(user.tenantId, id);
  }

  @Post('items/:id/movements')
  recordMovement(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body({ schema: recordStockMovementSchema }) body: RecordStockMovementInput,
  ) {
    return this.inventoryService.recordMovement(user.tenantId, id, body);
  }

  @Get('items/:id/movements')
  listMovements(@CurrentUser() user: User, @Param('id') id: string) {
    return this.inventoryService.listMovements(user.tenantId, id);
  }
}
