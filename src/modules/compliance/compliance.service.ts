import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { findOrThrow } from '../../common/prisma/find-or-throw.js';
import type { CreateFilingInput } from './dto/create-filing.schema.js';
import type { ListFilingsInput } from './dto/list-filings.schema.js';
import type { UpdateFilingStatusInput } from './dto/update-filing-status.schema.js';

@Injectable()
export class ComplianceService {
  constructor(private readonly prisma: PrismaService) {}

  create(tenantId: string, input: CreateFilingInput) {
    return this.prisma.complianceFiling.create({ data: { ...input, tenantId } });
  }

  findAll(tenantId: string, query: ListFilingsInput) {
    return this.prisma.complianceFiling.findMany({
      where: {
        tenantId,
        ...(query.province ? { province: query.province } : {}),
        ...(query.status ? { status: query.status } : {}),
      },
      orderBy: { dueDate: 'asc' },
    });
  }

  findOne(tenantId: string, id: string) {
    return findOrThrow(
      () => this.prisma.complianceFiling.findFirst({ where: { id, tenantId } }),
      `Compliance filing ${id} not found`,
    );
  }

  async updateStatus(tenantId: string, id: string, input: UpdateFilingStatusInput) {
    await this.findOne(tenantId, id);
    return this.prisma.complianceFiling.update({ where: { id }, data: { status: input.status } });
  }
}
