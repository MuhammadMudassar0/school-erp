import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { vi } from 'vitest';
import { SisService } from './sis.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { StudentStatus } from '../../generated/prisma/enums.js';

describe('SisService', () => {
  let service: SisService;
  const prisma = {
    student: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [SisService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get(SisService);
  });

  it('promotes an active student to a new class/section', async () => {
    prisma.student.findUnique.mockResolvedValue({ id: '1', status: StudentStatus.ACTIVE });
    prisma.student.update.mockResolvedValue({ id: '1', classLabel: 'Grade 2', section: 'B' });

    const result = await service.promote('1', { classLabel: 'Grade 2', section: 'B' });

    expect(result.classLabel).toBe('Grade 2');
    expect(prisma.student.update).toHaveBeenCalledWith({
      where: { id: '1' },
      data: { classLabel: 'Grade 2', section: 'B' },
    });
  });

  it('refuses to promote a graduated student', async () => {
    prisma.student.findUnique.mockResolvedValue({ id: '1', status: StudentStatus.GRADUATED });

    await expect(service.promote('1', { classLabel: 'Grade 2' })).rejects.toThrow(
      BadRequestException,
    );
    expect(prisma.student.update).not.toHaveBeenCalled();
  });

  it('refuses to graduate a student who already transferred out', async () => {
    prisma.student.findUnique.mockResolvedValue({ id: '1', status: StudentStatus.TRANSFERRED_OUT });

    await expect(service.graduate('1')).rejects.toThrow(BadRequestException);
  });

  it('throws NotFoundException for a missing student', async () => {
    prisma.student.findUnique.mockResolvedValue(null);

    await expect(service.findOne('missing')).rejects.toThrow(NotFoundException);
  });
});
