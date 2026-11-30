import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { AdmissionsService } from './admissions.service.js';
import { Roles } from '../../common/auth/roles.decorator.js';
import { RolesGuard } from '../../common/auth/roles.guard.js';
import { createAdmissionSchema, type CreateAdmissionInput } from './dto/create-admission.schema.js';
import { listAdmissionsSchema, type ListAdmissionsInput } from './dto/list-admissions.schema.js';
import {
  updateAdmissionStatusSchema,
  type UpdateAdmissionStatusInput,
} from './dto/update-admission-status.schema.js';
import type { User } from '../../generated/prisma/client.js';

@Controller('admissions')
export class AdmissionsController {
  constructor(private readonly admissionsService: AdmissionsService) {}

  @Post()
  create(@CurrentUser() user: User, @Body({ schema: createAdmissionSchema }) body: CreateAdmissionInput) {
    return this.admissionsService.create(user.tenantId, body);
  }

  @Get()
  findAll(@CurrentUser() user: User, @Query({ schema: listAdmissionsSchema }) query: ListAdmissionsInput) {
    return this.admissionsService.findAll(user.tenantId, query);
  }

  @Get(':id')
  findOne(@CurrentUser() user: User, @Param('id') id: string) {
    return this.admissionsService.findOne(user.tenantId, id);
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles('CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN')
  updateStatus(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body({ schema: updateAdmissionStatusSchema }) body: UpdateAdmissionStatusInput,
  ) {
    return this.admissionsService.updateStatus(user.tenantId, id, body.status);
  }
}
