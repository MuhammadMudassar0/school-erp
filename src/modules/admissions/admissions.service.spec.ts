import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { vi } from 'vitest';
import { AdmissionsService } from './admissions.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AdmissionStatus } from '../../generated/prisma/enums.js';

describe('AdmissionsService', () => {
  let service: AdmissionsService;
  const prisma = {
    admission: {
      findFirst: vi.fn(),
      update: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [AdmissionsService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get(AdmissionsService);
  });

  it('allows APPLIED -> OFFERED', async () => {
    prisma.admission.findFirst.mockResolvedValue({ id: '1', status: AdmissionStatus.APPLIED });
    prisma.admission.update.mockResolvedValue({ id: '1', status: AdmissionStatus.OFFERED });

    const result = await service.updateStatus('t1', '1', AdmissionStatus.OFFERED);

    expect(result.status).toBe(AdmissionStatus.OFFERED);
    expect(prisma.admission.findFirst).toHaveBeenCalledWith({ where: { id: '1', tenantId: 't1' } });
    expect(prisma.admission.update).toHaveBeenCalledWith({
      where: { id: '1' },
      data: { status: AdmissionStatus.OFFERED },
    });
  });

  it('rejects ENROLLED -> APPLIED as an invalid transition', async () => {
    prisma.admission.findFirst.mockResolvedValue({ id: '1', status: AdmissionStatus.ENROLLED });

    await expect(service.updateStatus('t1', '1', AdmissionStatus.APPLIED)).rejects.toThrow(
      BadRequestException,
    );
    expect(prisma.admission.update).not.toHaveBeenCalled();
  });

  it('throws NotFoundException when the admission does not exist', async () => {
    prisma.admission.findFirst.mockResolvedValue(null);

    await expect(service.updateStatus('t1', 'missing', AdmissionStatus.OFFERED)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('throws NotFoundException for an admission that belongs to a different tenant', async () => {
    // findFirst scoped by tenantId returns null for a cross-tenant id, same as a missing one.
    prisma.admission.findFirst.mockResolvedValue(null);

    await expect(service.updateStatus('t1', 'belongs-to-t2', AdmissionStatus.OFFERED)).rejects.toThrow(
      NotFoundException,
    );
  });
});
