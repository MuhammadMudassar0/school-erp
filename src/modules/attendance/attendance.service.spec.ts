import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { vi } from 'vitest';
import { AttendanceService } from './attendance.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { StudentScopeService } from '../../common/auth/student-scope.service.js';
import { SubjectsService } from '../subjects/subjects.service.js';
import { AttendanceStatus, UserRole } from '../../generated/prisma/enums.js';
import type { User } from '../../generated/prisma/client.js';

describe('AttendanceService', () => {
  let service: AttendanceService;
  const adminUser = { id: 'u1', tenantId: 't1', role: UserRole.CAMPUS_ADMIN } as User;

  const prisma = {
    attendanceRecord: {
      upsert: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
    },
    student: {
      findFirst: vi.fn(),
    },
  };
  const subjects = { teacherMayActOn: vi.fn() };
  const studentScope = {
    ownStudentIds: vi.fn().mockResolvedValue(null),
    assertCanAccessStudent: vi.fn().mockResolvedValue(undefined),
    resolveStudentFilter: vi.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    studentScope.ownStudentIds.mockResolvedValue(null);
    studentScope.assertCanAccessStudent.mockResolvedValue(undefined);
    studentScope.resolveStudentFilter.mockResolvedValue(undefined);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AttendanceService,
        { provide: PrismaService, useValue: prisma },
        { provide: SubjectsService, useValue: subjects },
        { provide: StudentScopeService, useValue: studentScope },
      ],
    }).compile();

    service = module.get(AttendanceService);
  });

  it('upserts a single attendance record keyed by studentId + subjectId + date', async () => {
    const date = new Date('2026-01-10');
    prisma.attendanceRecord.upsert.mockResolvedValue({ id: '1', status: AttendanceStatus.PRESENT });

    await service.mark(adminUser, {
      studentId: 's1',
      subjectId: 'sub1',
      date,
      status: AttendanceStatus.PRESENT,
      capturedBy: 'manual',
    });

    expect(prisma.attendanceRecord.upsert).toHaveBeenCalledWith({
      where: { studentId_subjectId_date: { studentId: 's1', subjectId: 'sub1', date } },
      create: {
        tenantId: 't1',
        studentId: 's1',
        subjectId: 'sub1',
        date,
        status: AttendanceStatus.PRESENT,
        capturedBy: 'manual',
      },
      update: { status: AttendanceStatus.PRESENT, capturedBy: 'manual' },
    });
  });

  it('marks bulk attendance by upserting each record', async () => {
    const date = new Date('2026-01-10');
    prisma.attendanceRecord.upsert.mockResolvedValue({ id: '1' });

    await service.markBulk(adminUser, {
      subjectId: 'sub1',
      classLabel: '8',
      date,
      capturedBy: 'biometric',
      records: [
        { studentId: 's1', status: AttendanceStatus.PRESENT },
        { studentId: 's2', status: AttendanceStatus.ABSENT },
      ],
    });

    expect(prisma.attendanceRecord.upsert).toHaveBeenCalledTimes(2);
  });

  it('rejects a TEACHER marking bulk attendance for a subject/class they are not assigned to', async () => {
    const teacher = { id: 'teach1', tenantId: 't1', role: UserRole.TEACHER } as User;
    subjects.teacherMayActOn.mockResolvedValue(false);

    await expect(
      service.markBulk(teacher, {
        subjectId: 'sub1',
        classLabel: '8',
        date: new Date('2026-01-10'),
        capturedBy: 'manual',
        records: [{ studentId: 's1', status: AttendanceStatus.PRESENT }],
      }),
    ).rejects.toThrow('not assigned to teach this subject');
  });

  it('throws NotFoundException for a missing record', async () => {
    prisma.attendanceRecord.findFirst.mockResolvedValue(null);

    await expect(service.findOne(adminUser, 'missing')).rejects.toThrow(NotFoundException);
  });

  it('throws NotFoundException for a record that belongs to a different tenant', async () => {
    // findFirst scoped by tenantId returns null for a cross-tenant id, same as a missing one.
    prisma.attendanceRecord.findFirst.mockResolvedValue(null);

    await expect(service.findOne(adminUser, 'belongs-to-t2')).rejects.toThrow(NotFoundException);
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

    const result = await service.summary(adminUser, { studentId: 's1' });

    expect(result.totalDays).toBe(5);
    expect(result.present).toBe(2);
    expect(result.late).toBe(1);
    expect(result.absent).toBe(1);
    expect(result.leave).toBe(1);
    expect(result.attendancePercentage).toBe(60);
  });

  it('returns a zero percentage summary when there are no records', async () => {
    prisma.attendanceRecord.findMany.mockResolvedValue([]);

    const result = await service.summary(adminUser, { studentId: 's1' });

    expect(result.totalDays).toBe(0);
    expect(result.attendancePercentage).toBe(0);
  });
});
