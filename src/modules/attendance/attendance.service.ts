import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { findOrThrow } from '../../common/prisma/find-or-throw.js';
import { AttendanceStatus } from '../../generated/prisma/enums.js';
import type { MarkAttendanceInput } from './dto/mark-attendance.schema.js';
import type { MarkBulkAttendanceInput } from './dto/mark-bulk-attendance.schema.js';
import type { ListAttendanceInput } from './dto/list-attendance.schema.js';
import type { AttendanceSummaryInput } from './dto/attendance-summary.schema.js';

// LATE still counts as attended for the percentage; only ABSENT/LEAVE don't.
const ATTENDED_STATUSES: AttendanceStatus[] = [AttendanceStatus.PRESENT, AttendanceStatus.LATE];

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  mark(tenantId: string, input: MarkAttendanceInput) {
    return this.prisma.attendanceRecord.upsert({
      where: { studentId_date: { studentId: input.studentId, date: input.date } },
      create: {
        tenantId,
        studentId: input.studentId,
        date: input.date,
        status: input.status,
        capturedBy: input.capturedBy,
      },
      update: {
        status: input.status,
        capturedBy: input.capturedBy,
      },
    });
  }

  async markBulk(tenantId: string, input: MarkBulkAttendanceInput) {
    return Promise.all(
      input.records.map((record) =>
        this.mark(tenantId, {
          studentId: record.studentId,
          date: input.date,
          status: record.status,
          capturedBy: input.capturedBy,
        }),
      ),
    );
  }

  findAll(tenantId: string, query: ListAttendanceInput) {
    return this.prisma.attendanceRecord.findMany({
      where: {
        tenantId,
        ...(query.studentId ? { studentId: query.studentId } : {}),
        ...(query.status ? { status: query.status } : {}),
        ...(query.from || query.to
          ? {
              date: {
                ...(query.from ? { gte: query.from } : {}),
                ...(query.to ? { lte: query.to } : {}),
              },
            }
          : {}),
      },
      orderBy: { date: 'asc' },
    });
  }

  findOne(tenantId: string, id: string) {
    return findOrThrow(
      () => this.prisma.attendanceRecord.findFirst({ where: { id, tenantId } }),
      `Attendance record ${id} not found`,
    );
  }

  async summary(tenantId: string, query: AttendanceSummaryInput) {
    const records = await this.prisma.attendanceRecord.findMany({
      where: { tenantId, studentId: query.studentId },
      select: { status: true },
    });

    const totalDays = records.length;
    const counts = {
      present: 0,
      absent: 0,
      late: 0,
      leave: 0,
    };
    for (const record of records) {
      switch (record.status) {
        case AttendanceStatus.PRESENT:
          counts.present += 1;
          break;
        case AttendanceStatus.ABSENT:
          counts.absent += 1;
          break;
        case AttendanceStatus.LATE:
          counts.late += 1;
          break;
        case AttendanceStatus.LEAVE:
          counts.leave += 1;
          break;
      }
    }

    const attendedDays = records.filter((r) => ATTENDED_STATUSES.includes(r.status)).length;
    const attendancePercentage = totalDays === 0 ? 0 : Math.round((attendedDays / totalDays) * 10000) / 100;

    return {
      tenantId,
      studentId: query.studentId,
      totalDays,
      ...counts,
      attendancePercentage,
    };
  }
}
