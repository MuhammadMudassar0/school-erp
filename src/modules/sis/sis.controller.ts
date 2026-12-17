import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { SisService } from './sis.service.js';
import { Roles } from '../../common/auth/roles.decorator.js';
import { RolesGuard } from '../../common/auth/roles.guard.js';
import { createStudentSchema, type CreateStudentInput } from './dto/create-student.schema.js';
import { updateStudentSchema, type UpdateStudentInput } from './dto/update-student.schema.js';
import { promoteStudentSchema, type PromoteStudentInput } from './dto/promote-student.schema.js';
import { listStudentsSchema, type ListStudentsInput } from './dto/list-students.schema.js';
import type { User } from '../../generated/prisma/client.js';

@Controller('sis/students')
export class SisController {
  constructor(private readonly sisService: SisService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('PRINCIPAL', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN')
  create(@CurrentUser() user: User, @Body({ schema: createStudentSchema }) body: CreateStudentInput) {
    return this.sisService.create(user.tenantId, body);
  }

  @Get()
  findAll(@CurrentUser() user: User, @Query({ schema: listStudentsSchema }) query: ListStudentsInput) {
    return this.sisService.findAllForUser(user, query);
  }

  @Get(':id')
  findOne(@CurrentUser() user: User, @Param('id') id: string) {
    return this.sisService.findOneForUser(user, id);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('TEACHER', 'PRINCIPAL', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN')
  update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body({ schema: updateStudentSchema }) body: UpdateStudentInput,
  ) {
    return this.sisService.update(user.tenantId, id, body);
  }

  @Patch(':id/promote')
  @UseGuards(RolesGuard)
  @Roles('PRINCIPAL', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN')
  promote(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body({ schema: promoteStudentSchema }) body: PromoteStudentInput,
  ) {
    return this.sisService.promote(user.tenantId, id, body);
  }

  @Patch(':id/graduate')
  @UseGuards(RolesGuard)
  @Roles('PRINCIPAL', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN')
  graduate(@CurrentUser() user: User, @Param('id') id: string) {
    return this.sisService.graduate(user.tenantId, id);
  }

  @Patch(':id/transfer-out')
  @UseGuards(RolesGuard)
  @Roles('PRINCIPAL', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN')
  transferOut(@CurrentUser() user: User, @Param('id') id: string) {
    return this.sisService.transferOut(user.tenantId, id);
  }
}
