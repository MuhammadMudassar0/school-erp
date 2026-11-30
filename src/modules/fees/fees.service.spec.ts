import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { vi } from 'vitest';
import { FeesService } from './fees.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { FeeInvoiceStatus } from '../../generated/prisma/enums.js';
import { Prisma } from '../../generated/prisma/client.js';

describe('FeesService', () => {
  let service: FeesService;
  const tx = {
    feePayment: {
      create: vi.fn(),
      findUnique: vi.fn(),
      aggregate: vi.fn(),
    },
    feeInvoice: {
      update: vi.fn(),
    },
  };
  const prisma = {
    feeInvoice: {
      findFirst: vi.fn(),
    },
    $transaction: vi.fn((fn: (tx: unknown) => unknown) => fn(tx)),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    prisma.$transaction.mockImplementation((fn: (tx: unknown) => unknown) => fn(tx));
    const module: TestingModule = await Test.createTestingModule({
      providers: [FeesService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get(FeesService);
  });

  it('marks an invoice PAID once total payments reach the invoice amount', async () => {
    prisma.feeInvoice.findFirst.mockResolvedValue({
      id: 'inv1',
      amount: new Prisma.Decimal(1000),
    });
    tx.feePayment.create.mockResolvedValue({ id: 'pay1', amount: new Prisma.Decimal(1000) });
    tx.feePayment.aggregate.mockResolvedValue({ _sum: { amount: new Prisma.Decimal(1000) } });

    await service.recordPayment('t1', 'inv1', { provider: 'CASH', amount: 1000 });

    expect(prisma.feeInvoice.findFirst).toHaveBeenCalledWith({
      where: { id: 'inv1', tenantId: 't1' },
      include: { payments: true },
    });
    expect(tx.feeInvoice.update).toHaveBeenCalledWith({
      where: { id: 'inv1' },
      data: { status: FeeInvoiceStatus.PAID },
    });
  });

  it('marks an invoice PARTIALLY_PAID when payments are less than the amount', async () => {
    prisma.feeInvoice.findFirst.mockResolvedValue({
      id: 'inv1',
      amount: new Prisma.Decimal(1000),
    });
    tx.feePayment.create.mockResolvedValue({ id: 'pay1', amount: new Prisma.Decimal(400) });
    tx.feePayment.aggregate.mockResolvedValue({ _sum: { amount: new Prisma.Decimal(400) } });

    await service.recordPayment('t1', 'inv1', { provider: 'CASH', amount: 400 });

    expect(tx.feeInvoice.update).toHaveBeenCalledWith({
      where: { id: 'inv1' },
      data: { status: FeeInvoiceStatus.PARTIALLY_PAID },
    });
  });

  it('returns the existing payment on a duplicate provider+providerRef instead of creating another', async () => {
    prisma.feeInvoice.findFirst.mockResolvedValue({
      id: 'inv1',
      amount: new Prisma.Decimal(1000),
    });
    tx.feePayment.findUnique.mockResolvedValue({ id: 'existing-pay', amount: new Prisma.Decimal(1000) });
    tx.feePayment.aggregate.mockResolvedValue({ _sum: { amount: new Prisma.Decimal(1000) } });

    const result = await service.recordPayment('t1', 'inv1', {
      provider: 'JAZZCASH',
      providerRef: 'tx-123',
      amount: 1000,
    });

    expect(result).toEqual({ id: 'existing-pay', amount: new Prisma.Decimal(1000) });
    expect(tx.feePayment.create).not.toHaveBeenCalled();
  });

  it('throws NotFoundException for a missing invoice', async () => {
    prisma.feeInvoice.findFirst.mockResolvedValue(null);

    await expect(service.findOne('t1', 'missing')).rejects.toThrow(NotFoundException);
  });

  it('throws NotFoundException for an invoice that belongs to a different tenant', async () => {
    // findFirst scoped by tenantId returns null for a cross-tenant id, same as a missing one.
    prisma.feeInvoice.findFirst.mockResolvedValue(null);

    await expect(service.findOne('t1', 'belongs-to-t2')).rejects.toThrow(NotFoundException);
  });
});
