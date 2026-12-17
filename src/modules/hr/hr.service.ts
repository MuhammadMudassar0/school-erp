import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { findOrThrow } from '../../common/prisma/find-or-throw.js';
import type { CreateStaffInput } from './dto/create-staff.schema.js';
import type { ListStaffInput } from './dto/list-staff.schema.js';
import type { UpdateStaffStatusInput } from './dto/update-staff-status.schema.js';

@Injectable()
export class HrService {
  constructor(private readonly prisma: PrismaService) {}

  create(tenantId: string, input: CreateStaffInput) {
    return this.prisma.staffMember.create({ data: { ...input, tenantId } });
  }

  findAll(tenantId: string, query: ListStaffInput) {
    return this.prisma.staffMember.findMany({
      where: {
        tenantId,
        ...(query.department ? { department: query.department } : {}),
        ...(query.status ? { status: query.status } : {}),
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  findOne(tenantId: string, id: string) {
    return findOrThrow(
      () => this.prisma.staffMember.findFirst({ where: { id, tenantId } }),
      `Staff member ${id} not found`,
    );
  }

  async updateStatus(tenantId: string, id: string, input: UpdateStaffStatusInput) {
    await this.findOne(tenantId, id);
    return this.prisma.staffMember.update({ where: { id }, data: { status: input.status } });
  }
}
