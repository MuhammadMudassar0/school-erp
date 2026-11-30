import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { findOrThrow } from '../../common/prisma/find-or-throw.js';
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

  create(tenantId: string, input: CreateAdmissionInput) {
    return this.prisma.admission.create({
      data: {
        tenantId,
        applicant: input.applicant,
      },
    });
  }

  findAll(tenantId: string, query: ListAdmissionsInput) {
    return this.prisma.admission.findMany({
      where: {
        tenantId,
        ...(query.status ? { status: query.status } : {}),
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  findOne(tenantId: string, id: string) {
    return findOrThrow(
      () => this.prisma.admission.findFirst({ where: { id, tenantId } }),
      `Admission ${id} not found`,
    );
  }

  async updateStatus(tenantId: string, id: string, nextStatus: AdmissionStatus) {
    const admission = await this.findOne(tenantId, id);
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
