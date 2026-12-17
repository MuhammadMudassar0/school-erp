import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { findOrThrow } from '../../common/prisma/find-or-throw.js';
import type { CreateItemInput } from './dto/create-item.schema.js';
import type { ListItemsInput } from './dto/list-items.schema.js';
import type { RecordStockMovementInput } from './dto/record-stock-movement.schema.js';

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  create(tenantId: string, input: CreateItemInput) {
    return this.prisma.inventoryItem.create({ data: { ...input, tenantId } });
  }

  findAll(tenantId: string, query: ListItemsInput) {
    return this.prisma.inventoryItem.findMany({
      where: { tenantId, ...(query.category ? { category: query.category } : {}) },
      orderBy: { name: 'asc' },
    });
  }

  findOne(tenantId: string, id: string) {
    return findOrThrow(
      () => this.prisma.inventoryItem.findFirst({ where: { id, tenantId } }),
      `Inventory item ${id} not found`,
    );
  }

  async recordMovement(tenantId: string, itemId: string, input: RecordStockMovementInput) {
    const item = await this.findOne(tenantId, itemId);
    const newQuantity = item.quantity + input.delta;
    if (newQuantity < 0) {
      throw new BadRequestException(`Not enough stock of "${item.name}" for this movement`);
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.inventoryItem.update({ where: { id: itemId }, data: { quantity: newQuantity } });
      return tx.stockMovement.create({
        data: { tenantId, itemId, delta: input.delta, reason: input.reason, notes: input.notes },
      });
    });
  }

  listMovements(tenantId: string, itemId: string) {
    return this.prisma.stockMovement.findMany({
      where: { tenantId, itemId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
