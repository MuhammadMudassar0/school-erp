import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { StudentStatus } from '../../generated/prisma/enums.js';
import type { CreateStudentInput } from './dto/create-student.schema.js';
import type { UpdateStudentInput } from './dto/update-student.schema.js';
import type { PromoteStudentInput } from './dto/promote-student.schema.js';
import type { ListStudentsInput } from './dto/list-students.schema.js';

@Injectable()
export class SisService {
  constructor(private readonly prisma: PrismaService) {}

  create(input: CreateStudentInput) {
    return this.prisma.student.create({ data: input });
  }

  findAll(query: ListStudentsInput) {
    return this.prisma.student.findMany({
      where: {
        tenantId: query.tenantId,
        ...(query.classLabel ? { classLabel: query.classLabel } : {}),
        ...(query.status ? { status: query.status } : {}),
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(id: string) {
    const student = await this.prisma.student.findUnique({ where: { id } });
    if (!student) {
      throw new NotFoundException(`Student ${id} not found`);
    }
    return student;
  }

  async update(id: string, input: UpdateStudentInput) {
    await this.findOne(id);
    return this.prisma.student.update({ where: { id }, data: input });
  }

  async promote(id: string, input: PromoteStudentInput) {
    const student = await this.findOne(id);
    this.assertActive(student.status, 'promoted');
    return this.prisma.student.update({
      where: { id },
      data: { classLabel: input.classLabel, section: input.section },
    });
  }

  async graduate(id: string) {
    const student = await this.findOne(id);
    this.assertActive(student.status, 'graduated');
    return this.prisma.student.update({
      where: { id },
      data: { status: StudentStatus.GRADUATED },
    });
  }

  async transferOut(id: string) {
    const student = await this.findOne(id);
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
