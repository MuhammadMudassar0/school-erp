import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { vi } from 'vitest';
import { AttendanceService } from './attendance.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AttendanceStatus } from '../../generated/prisma/enums.js';

describe('AttendanceService', () => {
  let service: AttendanceService;
  const prisma = {
    attendanceRecord: {
      upsert: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [AttendanceService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get(AttendanceService);
  });

  it('upserts a single attendance record keyed by studentId + date', async () => {
    const date = new Date('2026-01-10');
    prisma.attendanceRecord.upsert.mockResolvedValue({ id: '1', status: AttendanceStatus.PRESENT });

    await service.mark('t1', {
      studentId: 's1',
      date,
      status: AttendanceStatus.PRESENT,
      capturedBy: 'manual',
    });

    expect(prisma.attendanceRecord.upsert).toHaveBeenCalledWith({
      where: { studentId_date: { studentId: 's1', date } },
      create: { tenantId: 't1', studentId: 's1', date, status: AttendanceStatus.PRESENT, capturedBy: 'manual' },
      update: { status: AttendanceStatus.PRESENT, capturedBy: 'manual' },
    });
  });

  it('marks bulk attendance by upserting each record', async () => {
    const date = new Date('2026-01-10');
    prisma.attendanceRecord.upsert.mockResolvedValue({ id: '1' });

    await service.markBulk('t1', {
      date,
      capturedBy: 'biometric',
      records: [
        { studentId: 's1', status: AttendanceStatus.PRESENT },
        { studentId: 's2', status: AttendanceStatus.ABSENT },
      ],
    });

    expect(prisma.attendanceRecord.upsert).toHaveBeenCalledTimes(2);
  });

  it('throws NotFoundException for a missing record', async () => {
    prisma.attendanceRecord.findFirst.mockResolvedValue(null);

    await expect(service.findOne('t1', 'missing')).rejects.toThrow(NotFoundException);
  });

  it('throws NotFoundException for a record that belongs to a different tenant', async () => {
    // findFirst scoped by tenantId returns null for a cross-tenant id, same as a missing one.
    prisma.attendanceRecord.findFirst.mockResolvedValue(null);

    await expect(service.findOne('t1', 'belongs-to-t2')).rejects.toThrow(NotFoundException);
    expect(prisma.attendanceRecord.findFirst).toHaveBeenCalledWith({
      where: { id: 'belongs-to-t2', tenantId: 't1' },
    });
  });

  it('computes a summary counting PRESENT and LATE as attended', async () => {
    prisma.attendanceRecord.findMany.mockResolvedValue([
      { status: AttendanceStatus.PRESENT },
      { status: AttendanceStatus.PRESENT },
      { status: AttendanceStatus.LATE },
      { status: AttendanceStatus.ABSENT },
      { status: AttendanceStatus.LEAVE },
    ]);

    const result = await service.summary('t1', { studentId: 's1' });

    expect(result.totalDays).toBe(5);
    expect(result.present).toBe(2);
    expect(result.late).toBe(1);
    expect(result.absent).toBe(1);
    expect(result.leave).toBe(1);
    expect(result.attendancePercentage).toBe(60);
  });

  it('returns a zero percentage summary when there are no records', async () => {
    prisma.attendanceRecord.findMany.mockResolvedValue([]);

    const result = await service.summary('t1', { studentId: 's1' });

    expect(result.totalDays).toBe(0);
    expect(result.attendancePercentage).toBe(0);
  });
});
