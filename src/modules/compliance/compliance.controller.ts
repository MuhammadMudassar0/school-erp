import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { ComplianceService } from './compliance.service.js';
import { Roles } from '../../common/auth/roles.decorator.js';
import { RolesGuard } from '../../common/auth/roles.guard.js';
import { createFilingSchema, type CreateFilingInput } from './dto/create-filing.schema.js';
import { listFilingsSchema, type ListFilingsInput } from './dto/list-filings.schema.js';
import { updateFilingStatusSchema, type UpdateFilingStatusInput } from './dto/update-filing-status.schema.js';
import type { User } from '../../generated/prisma/client.js';

// Registration/tax/voucher compliance data — admin leadership only.
@Controller('compliance/filings')
@UseGuards(RolesGuard)
@Roles('PRINCIPAL', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN')
export class ComplianceController {
  constructor(private readonly complianceService: ComplianceService) {}

  @Post()
  create(@CurrentUser() user: User, @Body({ schema: createFilingSchema }) body: CreateFilingInput) {
    return this.complianceService.create(user.tenantId, body);
  }

  @Get()
  findAll(@CurrentUser() user: User, @Query({ schema: listFilingsSchema }) query: ListFilingsInput) {
    return this.complianceService.findAll(user.tenantId, query);
  }

  @Get(':id')
  findOne(@CurrentUser() user: User, @Param('id') id: string) {
    return this.complianceService.findOne(user.tenantId, id);
  }

  @Patch(':id/status')
  updateStatus(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body({ schema: updateFilingStatusSchema }) body: UpdateFilingStatusInput,
  ) {
    return this.complianceService.updateStatus(user.tenantId, id, body);
  }
}
