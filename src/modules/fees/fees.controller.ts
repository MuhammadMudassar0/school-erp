import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { FeesService } from './fees.service.js';
import { Roles } from '../../common/auth/roles.decorator.js';
import { RolesGuard } from '../../common/auth/roles.guard.js';
import { createFeeInvoiceSchema, type CreateFeeInvoiceInput } from './dto/create-fee-invoice.schema.js';
import { listFeeInvoicesSchema, type ListFeeInvoicesInput } from './dto/list-fee-invoices.schema.js';
import { recordPaymentSchema, type RecordPaymentInput } from './dto/record-payment.schema.js';
import type { User } from '../../generated/prisma/client.js';

@Controller('fees/invoices')
export class FeesController {
  constructor(private readonly feesService: FeesService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('ACCOUNTANT', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN')
  create(@CurrentUser() user: User, @Body({ schema: createFeeInvoiceSchema }) body: CreateFeeInvoiceInput) {
    return this.feesService.create(user.tenantId, body);
  }

  @Get()
  findAll(@CurrentUser() user: User, @Query({ schema: listFeeInvoicesSchema }) query: ListFeeInvoicesInput) {
    return this.feesService.findAll(user, query);
  }

  // Tenant-wide financial list — never self-service.
  @Get('defaulters')
  @UseGuards(RolesGuard)
  @Roles('ACCOUNTANT', 'PRINCIPAL', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN')
  listDefaulters(@CurrentUser() user: User) {
    return this.feesService.listDefaulters(user.tenantId);
  }

  @Get(':id')
  findOne(@CurrentUser() user: User, @Param('id') id: string) {
    return this.feesService.findOne(user, id);
  }

  @Post(':id/payments')
  @UseGuards(RolesGuard)
  @Roles('ACCOUNTANT', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN')
  recordPayment(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body({ schema: recordPaymentSchema }) body: RecordPaymentInput,
  ) {
    return this.feesService.recordPayment(user.tenantId, id, body);
  }
}
