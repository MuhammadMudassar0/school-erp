import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { vi } from 'vitest';
import { ExamsService } from './exams.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { StudentScopeService } from '../../common/auth/student-scope.service.js';
import { ExamScheme } from '../../generated/prisma/enums.js';

describe('ExamsService', () => {
  let service: ExamsService;
  const prisma = {
    exam: {
      findFirst: vi.fn(),
    },
    examResult: {
      upsert: vi.fn(),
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
        ExamsService,
        { provide: PrismaService, useValue: prisma },
        { provide: StudentScopeService, useValue: studentScope },
      ],
    }).compile();

    service = module.get(ExamsService);
  });

  it('resolves marks into a grade for a LOCAL_BOARD exam', async () => {
    prisma.exam.findFirst.mockResolvedValue({
      id: 'exam1',
      tenantId: 't1',
      scheme: ExamScheme.LOCAL_BOARD,
      totalMarks: 100,
    });
    prisma.examResult.upsert.mockImplementation((args: { create: unknown }) => args.create);

    const result = await service.recordResult('t1', 'exam1', { studentId: 's1', marks: 85 });

    expect(prisma.exam.findFirst).toHaveBeenCalledWith({ where: { id: 'exam1', tenantId: 't1' } });
    expect(result).toMatchObject({ marks: 85, grade: 'A1' });
  });

  it('resolves a letterGrade into its IBCC equivalence for an O_A_LEVEL exam', async () => {
    prisma.exam.findFirst.mockResolvedValue({
      id: 'exam1',
      tenantId: 't1',
      scheme: ExamScheme.O_A_LEVEL,
      totalMarks: null,
    });
    prisma.examResult.upsert.mockImplementation((args: { create: unknown }) => args.create);

    const result = await service.recordResult('t1', 'exam1', { studentId: 's1', letterGrade: 'A' });

    expect(result).toMatchObject({ letterGrade: 'A', grade: 'A', equivalentPercentage: 85 });
  });

  it('rejects marks submitted against an O_A_LEVEL exam', async () => {
    prisma.exam.findFirst.mockResolvedValue({
      id: 'exam1',
      tenantId: 't1',
      scheme: ExamScheme.O_A_LEVEL,
      totalMarks: null,
    });

    await expect(
      service.recordResult('t1', 'exam1', { studentId: 's1', marks: 90 }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects a letterGrade submitted against a LOCAL_BOARD exam', async () => {
    prisma.exam.findFirst.mockResolvedValue({
      id: 'exam1',
      tenantId: 't1',
      scheme: ExamScheme.LOCAL_BOARD,
      totalMarks: 100,
    });

    await expect(
      service.recordResult('t1', 'exam1', { studentId: 's1', letterGrade: 'A' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws NotFoundException for an exam that belongs to a different tenant', async () => {
    // findFirst scoped by tenantId returns null for a cross-tenant id, same as a missing one.
    prisma.exam.findFirst.mockResolvedValue(null);

    await expect(service.findOne('t1', 'belongs-to-t2')).rejects.toThrow(NotFoundException);
  });
});
