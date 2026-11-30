import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { findOrThrow } from '../../common/prisma/find-or-throw.js';
import { StudentStatus } from '../../generated/prisma/enums.js';
import type { CreateStudentInput } from './dto/create-student.schema.js';
import type { UpdateStudentInput } from './dto/update-student.schema.js';
import type { PromoteStudentInput } from './dto/promote-student.schema.js';
import type { ListStudentsInput } from './dto/list-students.schema.js';

@Injectable()
export class SisService {
  constructor(private readonly prisma: PrismaService) {}

  create(tenantId: string, input: CreateStudentInput) {
    return this.prisma.student.create({ data: { ...input, tenantId } });
  }

  findAll(tenantId: string, query: ListStudentsInput) {
    return this.prisma.student.findMany({
      where: {
        tenantId,
        ...(query.classLabel ? { classLabel: query.classLabel } : {}),
        ...(query.status ? { status: query.status } : {}),
      },
      orderBy: { createdAt: 'asc' },
    });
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
