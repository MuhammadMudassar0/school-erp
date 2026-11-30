import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { findOrThrow } from '../../common/prisma/find-or-throw.js';
import { FeeInvoiceStatus } from '../../generated/prisma/enums.js';
import { Prisma } from '../../generated/prisma/client.js';
import type { CreateFeeInvoiceInput } from './dto/create-fee-invoice.schema.js';
import type { ListFeeInvoicesInput } from './dto/list-fee-invoices.schema.js';
import type { RecordPaymentInput } from './dto/record-payment.schema.js';
import type { ListDefaultersInput } from './dto/list-defaulters.schema.js';

@Injectable()
export class FeesService {
  constructor(private readonly prisma: PrismaService) {}

  create(input: CreateFeeInvoiceInput) {
    return this.prisma.feeInvoice.create({ data: input });
  }

  findAll(query: ListFeeInvoicesInput) {
    return this.prisma.feeInvoice.findMany({
      where: {
        tenantId: query.tenantId,
        ...(query.studentId ? { studentId: query.studentId } : {}),
        ...(query.status ? { status: query.status } : {}),
      },
      orderBy: { dueDate: 'asc' },
    });
  }

  findOne(id: string) {
    return findOrThrow(
      () => this.prisma.feeInvoice.findUnique({ where: { id }, include: { payments: true } }),
      `Fee invoice ${id} not found`,
    );
  }

  async recordPayment(invoiceId: string, input: RecordPaymentInput) {
    const invoice = await this.findOne(invoiceId);

    return this.prisma.$transaction(async (tx) => {
      const payment = await this.createPaymentIdempotently(tx, invoiceId, input);

      const { _sum } = await tx.feePayment.aggregate({
        where: { invoiceId },
        _sum: { amount: true },
      });
      const totalPaid = _sum.amount ?? new Prisma.Decimal(0);

      await tx.feeInvoice.update({
        where: { id: invoiceId },
        data: { status: this.statusFor(totalPaid, invoice.amount) },
      });

      return payment;
    });
  }

  // Marking an invoice OVERDUE isn't a state a payment transitions it into — it's
  // a read-time fact (unpaid + past due date), computed here rather than stored,
  // so it can never go stale or race against a payment landing at the same moment.
  async listDefaulters(query: ListDefaultersInput) {
    const invoices = await this.prisma.feeInvoice.findMany({
      where: {
        tenantId: query.tenantId,
        status: { not: FeeInvoiceStatus.PAID },
        dueDate: { lt: new Date() },
      },
      orderBy: { dueDate: 'asc' },
    });

    const now = Date.now();
    return invoices.map((invoice) => ({
      ...invoice,
      daysOverdue: Math.floor((now - invoice.dueDate.getTime()) / (1000 * 60 * 60 * 24)),
    }));
  }

  // Postgres aborts the whole transaction on a unique-constraint error, so a
  // following query (to fetch the existing row) can't run in that same
  // transaction — check-then-create instead of create-then-recover. This
  // leaves a narrow race for truly concurrent duplicate webhook deliveries
  // with the same providerRef, which sequential retries (the common case)
  // never hit; closing that race fully would need a DB-level advisory lock,
  // not justified for this stage.
  private async createPaymentIdempotently(
    tx: Prisma.TransactionClient,
    invoiceId: string,
    input: RecordPaymentInput,
  ) {
    if (input.providerRef) {
      const existing = await tx.feePayment.findUnique({
        where: { provider_providerRef: { provider: input.provider, providerRef: input.providerRef } },
      });
      if (existing) {
        return existing;
      }
    }

    return tx.feePayment.create({
      data: {
        invoiceId,
        provider: input.provider,
        providerRef: input.providerRef,
        amount: input.amount,
      },
    });
  }

  private statusFor(totalPaid: Prisma.Decimal, invoiceAmount: Prisma.Decimal): FeeInvoiceStatus {
    if (totalPaid.greaterThanOrEqualTo(invoiceAmount)) {
      return FeeInvoiceStatus.PAID;
    }
    if (totalPaid.greaterThan(0)) {
      return FeeInvoiceStatus.PARTIALLY_PAID;
    }
    return FeeInvoiceStatus.PENDING;
  }
}
