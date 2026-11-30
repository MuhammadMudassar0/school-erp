import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AdmissionStatus } from '../../generated/prisma/enums.js';
import type { CreateAdmissionInput } from './dto/create-admission.schema.js';
import type { ListAdmissionsInput } from './dto/list-admissions.schema.js';

const ALLOWED_TRANSITIONS: Record<AdmissionStatus, AdmissionStatus[]> = {
  [AdmissionStatus.APPLIED]: [AdmissionStatus.WAITLISTED, AdmissionStatus.OFFERED, AdmissionStatus.REJECTED],
  [AdmissionStatus.WAITLISTED]: [AdmissionStatus.OFFERED, AdmissionStatus.REJECTED],
  [AdmissionStatus.OFFERED]: [AdmissionStatus.ENROLLED, AdmissionStatus.REJECTED],
  [AdmissionStatus.ENROLLED]: [],
  [AdmissionStatus.REJECTED]: [],
};

@Injectable()
export class AdmissionsService {
  constructor(private readonly prisma: PrismaService) {}

  create(input: CreateAdmissionInput) {
    return this.prisma.admission.create({
      data: {
        tenantId: input.tenantId,
        applicant: input.applicant,
      },
    });
  }

  findAll(query: ListAdmissionsInput) {
    return this.prisma.admission.findMany({
      where: {
        tenantId: query.tenantId,
        ...(query.status ? { status: query.status } : {}),
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(id: string) {
    const admission = await this.prisma.admission.findUnique({ where: { id } });
    if (!admission) {
      throw new NotFoundException(`Admission ${id} not found`);
    }
    return admission;
  }

  async updateStatus(id: string, nextStatus: AdmissionStatus) {
    const admission = await this.findOne(id);
    const allowed = ALLOWED_TRANSITIONS[admission.status];
    if (!allowed.includes(nextStatus)) {
      throw new BadRequestException(
        `Cannot move admission from ${admission.status} to ${nextStatus}`,
      );
    }
    return this.prisma.admission.update({
      where: { id },
      data: { status: nextStatus },
    });
  }
}
