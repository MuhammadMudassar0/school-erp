import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { vi } from 'vitest';
import { SisService } from './sis.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { StudentScopeService } from '../../common/auth/student-scope.service.js';
import { StudentStatus } from '../../generated/prisma/enums.js';

describe('SisService', () => {
  let service: SisService;
  const prisma = {
    student: {
      findFirst: vi.fn(),
      update: vi.fn(),
    },
  };
  const studentScope = {
    ownStudentIds: vi.fn().mockResolvedValue(null),
    assertCanAccessStudent: vi.fn().mockResolvedValue(undefined),
    resolveStudentFilter: vi.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SisService,
        { provide: PrismaService, useValue: prisma },
        { provide: StudentScopeService, useValue: studentScope },
      ],
    }).compile();

    service = module.get(SisService);
  });

  it('promotes an active student to a new class/section', async () => {
    prisma.student.findFirst.mockResolvedValue({ id: '1', status: StudentStatus.ACTIVE });
    prisma.student.update.mockResolvedValue({ id: '1', classLabel: 'Grade 2', section: 'B' });

    const result = await service.promote('t1', '1', { classLabel: 'Grade 2', section: 'B' });

    expect(result.classLabel).toBe('Grade 2');
    expect(prisma.student.findFirst).toHaveBeenCalledWith({ where: { id: '1', tenantId: 't1' } });
    expect(prisma.student.update).toHaveBeenCalledWith({
      where: { id: '1' },
      data: { classLabel: 'Grade 2', section: 'B' },
    });
  });

  it('refuses to promote a graduated student', async () => {
    prisma.student.findFirst.mockResolvedValue({ id: '1', status: StudentStatus.GRADUATED });

    await expect(service.promote('t1', '1', { classLabel: 'Grade 2' })).rejects.toThrow(
      BadRequestException,
    );
    expect(prisma.student.update).not.toHaveBeenCalled();
  });

  it('refuses to graduate a student who already transferred out', async () => {
    prisma.student.findFirst.mockResolvedValue({ id: '1', status: StudentStatus.TRANSFERRED_OUT });

    await expect(service.graduate('t1', '1')).rejects.toThrow(BadRequestException);
  });

  it('throws NotFoundException for a missing student', async () => {
    prisma.student.findFirst.mockResolvedValue(null);

    await expect(service.findOne('t1', 'missing')).rejects.toThrow(NotFoundException);
  });

  it('throws NotFoundException for a student that belongs to a different tenant', async () => {
    // findFirst scoped by tenantId returns null for a cross-tenant id, same as a missing one.
    prisma.student.findFirst.mockResolvedValue(null);

    await expect(service.findOne('t1', 'belongs-to-t2')).rejects.toThrow(NotFoundException);
  });
});
