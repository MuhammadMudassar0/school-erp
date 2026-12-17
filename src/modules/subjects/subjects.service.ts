import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { findOrThrow } from '../../common/prisma/find-or-throw.js';
import type { CreateSubjectInput } from './dto/create-subject.schema.js';
import type { ListSubjectsInput } from './dto/list-subjects.schema.js';
import type { AssignTeacherInput } from './dto/assign-teacher.schema.js';

@Injectable()
export class SubjectsService {
  constructor(private readonly prisma: PrismaService) {}

  create(tenantId: string, input: CreateSubjectInput) {
    return this.prisma.subject.create({ data: { ...input, tenantId } });
  }

  findAll(tenantId: string, query: ListSubjectsInput) {
    return this.prisma.subject.findMany({
      where: { tenantId, ...(query.classLabel ? { classLabel: query.classLabel } : {}) },
      orderBy: { name: 'asc' },
    });
  }

  findOne(tenantId: string, id: string) {
    return findOrThrow(
      () => this.prisma.subject.findFirst({ where: { id, tenantId } }),
      `Subject ${id} not found`,
    );
  }

  async assignTeacher(tenantId: string, input: AssignTeacherInput) {
    await this.findOne(tenantId, input.subjectId);
    return this.prisma.classTeacherAssignment.create({
      data: {
        tenantId,
        teacherId: input.teacherId,
        subjectId: input.subjectId,
        classLabel: input.classLabel,
        section: input.section,
      },
    });
  }

  listAssignments(tenantId: string, filters: { teacherId?: string; classLabel?: string }) {
    return this.prisma.classTeacherAssignment.findMany({
      where: {
        tenantId,
        ...(filters.teacherId ? { teacherId: filters.teacherId } : {}),
        ...(filters.classLabel ? { classLabel: filters.classLabel } : {}),
      },
      include: { subject: true },
      orderBy: { classLabel: 'asc' },
    });
  }

  // A TEACHER may only mark/record for a subject+class they're assigned to.
  // Any other role (admin, principal, ...) is never restricted by this check.
  async teacherMayActOn(tenantId: string, teacherId: string, subjectId: string, classLabel: string) {
    const assignment = await this.prisma.classTeacherAssignment.findFirst({
      where: { tenantId, teacherId, subjectId, classLabel },
    });
    return assignment !== null;
  }
}
