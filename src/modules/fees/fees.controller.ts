import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { FeesService } from './fees.service.js';
import { createFeeInvoiceSchema, type CreateFeeInvoiceInput } from './dto/create-fee-invoice.schema.js';
import { listFeeInvoicesSchema, type ListFeeInvoicesInput } from './dto/list-fee-invoices.schema.js';
import { recordPaymentSchema, type RecordPaymentInput } from './dto/record-payment.schema.js';
import { listDefaultersSchema, type ListDefaultersInput } from './dto/list-defaulters.schema.js';

@Controller('fees/invoices')
export class FeesController {
  constructor(private readonly feesService: FeesService) {}

  @Post()
  create(@Body({ schema: createFeeInvoiceSchema }) body: CreateFeeInvoiceInput) {
    return this.feesService.create(body);
  }

  @Get()
  findAll(@Query({ schema: listFeeInvoicesSchema }) query: ListFeeInvoicesInput) {
    return this.feesService.findAll(query);
  }

  @Get('defaulters')
  listDefaulters(@Query({ schema: listDefaultersSchema }) query: ListDefaultersInput) {
    return this.feesService.listDefaulters(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.feesService.findOne(id);
  }

  @Post(':id/payments')
  recordPayment(@Param('id') id: string, @Body({ schema: recordPaymentSchema }) body: RecordPaymentInput) {
    return this.feesService.recordPayment(id, body);
  }
}
