import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { HrService } from './hr.service.js';
import { Roles } from '../../common/auth/roles.decorator.js';
import { RolesGuard } from '../../common/auth/roles.guard.js';
import { createStaffSchema, type CreateStaffInput } from './dto/create-staff.schema.js';
import { listStaffSchema, type ListStaffInput } from './dto/list-staff.schema.js';
import { updateStaffStatusSchema, type UpdateStaffStatusInput } from './dto/update-staff-status.schema.js';
import type { User } from '../../generated/prisma/client.js';

// Staff personal info (phone/email) is internal-only: no TEACHER/ACCOUNTANT/
// STUDENT/PARENT access, read or write.
@Controller('hr/staff')
@UseGuards(RolesGuard)
@Roles('PRINCIPAL', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN')
export class HrController {
  constructor(private readonly hrService: HrService) {}

  @Post()
  create(@CurrentUser() user: User, @Body({ schema: createStaffSchema }) body: CreateStaffInput) {
    return this.hrService.create(user.tenantId, body);
  }

  @Get()
  findAll(@CurrentUser() user: User, @Query({ schema: listStaffSchema }) query: ListStaffInput) {
    return this.hrService.findAll(user.tenantId, query);
  }

  @Get(':id')
  findOne(@CurrentUser() user: User, @Param('id') id: string) {
    return this.hrService.findOne(user.tenantId, id);
  }

  @Patch(':id/status')
  updateStatus(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body({ schema: updateStaffStatusSchema }) body: UpdateStaffStatusInput,
  ) {
    return this.hrService.updateStatus(user.tenantId, id, body);
  }
}
