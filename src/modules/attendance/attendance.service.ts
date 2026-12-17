import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { findOrThrow } from '../../common/prisma/find-or-throw.js';
import { StudentScopeService } from '../../common/auth/student-scope.service.js';
import { SubjectsService } from '../subjects/subjects.service.js';
import { AttendanceStatus, UserRole } from '../../generated/prisma/enums.js';
import type { User } from '../../generated/prisma/client.js';
import type { MarkAttendanceInput } from './dto/mark-attendance.schema.js';
import type { MarkBulkAttendanceInput } from './dto/mark-bulk-attendance.schema.js';
import type { ListAttendanceInput } from './dto/list-attendance.schema.js';
import type { AttendanceSummaryInput } from './dto/attendance-summary.schema.js';

// LATE still counts as attended for the percentage; only ABSENT/LEAVE don't.
const ATTENDED_STATUSES: AttendanceStatus[] = [AttendanceStatus.PRESENT, AttendanceStatus.LATE];

@Injectable()
export class AttendanceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly subjects: SubjectsService,
    private readonly studentScope: StudentScopeService,
  ) {}

  async mark(user: User, input: MarkAttendanceInput) {
    await this.assertTeacherMayMark(user, input.subjectId, input.studentId);
    return this.upsert(user.tenantId, input);
  }

  async markBulk(user: User, input: MarkBulkAttendanceInput) {
    if (user.role === UserRole.TEACHER) {
      const allowed = await this.subjects.teacherMayActOn(
        user.tenantId,
        user.id,
        input.subjectId,
        input.classLabel,
      );
      if (!allowed) {
        throw new ForbiddenException('You are not assigned to teach this subject for this class');
      }
    }

    return Promise.all(
      input.records.map((record) =>
        this.upsert(user.tenantId, {
          studentId: record.studentId,
          subjectId: input.subjectId,
          date: input.date,
          status: record.status,
          capturedBy: input.capturedBy,
        }),
      ),
    );
  }

  async findAll(user: User, query: ListAttendanceInput) {
    const studentFilter = await this.studentScope.resolveStudentFilter(user, query.studentId);

    return this.prisma.attendanceRecord.findMany({
      where: {
        tenantId: user.tenantId,
        ...(studentFilter
          ? Array.isArray(studentFilter)
            ? { studentId: { in: studentFilter } }
            : { studentId: studentFilter }
          : {}),
        ...(query.subjectId ? { subjectId: query.subjectId } : {}),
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

  async findOne(user: User, id: string) {
    const record = await findOrThrow(
      () => this.prisma.attendanceRecord.findFirst({ where: { id, tenantId: user.tenantId } }),
      `Attendance record ${id} not found`,
    );
    await this.studentScope.assertCanAccessStudent(user, record.studentId);
    return record;
  }

  async summary(user: User, query: AttendanceSummaryInput) {
    const studentId = query.studentId ?? (await this.resolveSingleOwnStudentId(user));
    await this.studentScope.assertCanAccessStudent(user, studentId);

    const records = await this.prisma.attendanceRecord.findMany({
      where: {
        tenantId: user.tenantId,
        studentId,
        ...(query.subjectId ? { subjectId: query.subjectId } : {}),
      },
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
      tenantId: user.tenantId,
      studentId,
      totalDays,
      ...counts,
      attendancePercentage,
    };
  }

  private upsert(
    tenantId: string,
    input: { studentId: string; subjectId: string; date: Date; status: AttendanceStatus; capturedBy: string },
  ) {
    return this.prisma.attendanceRecord.upsert({
      where: {
        studentId_subjectId_date: { studentId: input.studentId, subjectId: input.subjectId, date: input.date },
      },
      create: {
        tenantId,
        studentId: input.studentId,
        subjectId: input.subjectId,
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

  private async assertTeacherMayMark(user: User, subjectId: string, studentId: string) {
    if (user.role !== UserRole.TEACHER) return;

    const student = await findOrThrow(
      () =>
        this.prisma.student.findFirst({
          where: { id: studentId, tenantId: user.tenantId },
          select: { classLabel: true },
        }),
      `Student ${studentId} not found`,
    );
    const allowed = await this.subjects.teacherMayActOn(user.tenantId, user.id, subjectId, student.classLabel);
    if (!allowed) {
      throw new ForbiddenException('You are not assigned to teach this subject for this class');
    }
  }

  private async resolveSingleOwnStudentId(user: User): Promise<string> {
    const scope = await this.studentScope.ownStudentIds(user);
    if (scope === null) {
      throw new BadRequestException('studentId is required');
    }
    if (scope.length === 0) {
      throw new ForbiddenException('No student is linked to this account');
    }
    if (scope.length > 1) {
      throw new BadRequestException('More than one student is linked to this account; specify studentId');
    }
    return scope[0];
  }
}
