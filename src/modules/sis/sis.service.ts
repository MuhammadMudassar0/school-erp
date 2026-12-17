import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { findOrThrow } from '../../common/prisma/find-or-throw.js';
import { StudentScopeService } from '../../common/auth/student-scope.service.js';
import { StudentStatus } from '../../generated/prisma/enums.js';
import type { User } from '../../generated/prisma/client.js';
import type { CreateStudentInput } from './dto/create-student.schema.js';
import type { UpdateStudentInput } from './dto/update-student.schema.js';
import type { PromoteStudentInput } from './dto/promote-student.schema.js';
import type { ListStudentsInput } from './dto/list-students.schema.js';

@Injectable()
export class SisService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly studentScope: StudentScopeService,
  ) {}

  create(tenantId: string, input: CreateStudentInput) {
    return this.prisma.student.create({ data: { ...input, tenantId } });
  }

  async findAllForUser(user: User, query: ListStudentsInput) {
    const studentFilter = await this.studentScope.resolveStudentFilter(user, undefined);

    return this.prisma.student.findMany({
      where: {
        tenantId: user.tenantId,
        ...(studentFilter
          ? { id: Array.isArray(studentFilter) ? { in: studentFilter } : studentFilter }
          : {}),
        ...(query.classLabel ? { classLabel: query.classLabel } : {}),
        ...(query.status ? { status: query.status } : {}),
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOneForUser(user: User, id: string) {
    const student = await this.findOne(user.tenantId, id);
    await this.studentScope.assertCanAccessStudent(user, student.id);
    return student;
  }

  findOne(tenantId: string, id: string) {
    return findOrThrow(
      () => this.prisma.student.findFirst({ where: { id, tenantId } }),
      `Student ${id} not found`,
    );
  }

  async update(tenantId: string, id: string, input: UpdateStudentInput) {
    await this.findOne(tenantId, id);
    return this.prisma.student.update({ where: { id }, data: input });
  }

  async promote(tenantId: string, id: string, input: PromoteStudentInput) {
    const student = await this.findOne(tenantId, id);
    this.assertActive(student.status, 'promoted');
    return this.prisma.student.update({
      where: { id },
      data: { classLabel: input.classLabel, section: input.section },
    });
  }

  async graduate(tenantId: string, id: string) {
    const student = await this.findOne(tenantId, id);
    this.assertActive(student.status, 'graduated');
    return this.prisma.student.update({
      where: { id },
      data: { status: StudentStatus.GRADUATED },
    });
  }

  async transferOut(tenantId: string, id: string) {
    const student = await this.findOne(tenantId, id);
    this.assertActive(student.status, 'transferred out');
    return this.prisma.student.update({
      where: { id },
      data: { status: StudentStatus.TRANSFERRED_OUT },
    });
  }

  private assertActive(status: StudentStatus, action: string) {
    if (status !== StudentStatus.ACTIVE) {
      throw new BadRequestException(`Cannot be ${action}: student is already ${status}`);
    }
  }
}
