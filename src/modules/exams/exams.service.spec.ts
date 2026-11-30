import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { vi } from 'vitest';
import { ExamsService } from './exams.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { ExamScheme } from '../../generated/prisma/enums.js';

describe('ExamsService', () => {
  let service: ExamsService;
  const prisma = {
    exam: {
      findUnique: vi.fn(),
    },
    examResult: {
      upsert: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [ExamsService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get(ExamsService);
  });

  it('resolves marks into a grade for a LOCAL_BOARD exam', async () => {
    prisma.exam.findUnique.mockResolvedValue({
      id: 'exam1',
      tenantId: 't1',
      scheme: ExamScheme.LOCAL_BOARD,
      totalMarks: 100,
    });
    prisma.examResult.upsert.mockImplementation((args: { create: unknown }) => args.create);

    const result = await service.recordResult('exam1', { studentId: 's1', marks: 85 });

    expect(result).toMatchObject({ marks: 85, grade: 'A1' });
  });

  it('resolves a letterGrade into its IBCC equivalence for an O_A_LEVEL exam', async () => {
    prisma.exam.findUnique.mockResolvedValue({
      id: 'exam1',
      tenantId: 't1',
      scheme: ExamScheme.O_A_LEVEL,
      totalMarks: null,
    });
    prisma.examResult.upsert.mockImplementation((args: { create: unknown }) => args.create);

    const result = await service.recordResult('exam1', { studentId: 's1', letterGrade: 'A' });

    expect(result).toMatchObject({ letterGrade: 'A', grade: 'A', equivalentPercentage: 85 });
  });

  it('rejects marks submitted against an O_A_LEVEL exam', async () => {
    prisma.exam.findUnique.mockResolvedValue({
      id: 'exam1',
      tenantId: 't1',
      scheme: ExamScheme.O_A_LEVEL,
      totalMarks: null,
    });

    await expect(service.recordResult('exam1', { studentId: 's1', marks: 90 })).rejects.toThrow(
      BadRequestException,
    );
  });

  it('rejects a letterGrade submitted against a LOCAL_BOARD exam', async () => {
    prisma.exam.findUnique.mockResolvedValue({
      id: 'exam1',
      tenantId: 't1',
      scheme: ExamScheme.LOCAL_BOARD,
      totalMarks: 100,
    });

    await expect(
      service.recordResult('exam1', { studentId: 's1', letterGrade: 'A' }),
    ).rejects.toThrow(BadRequestException);
  });
});
