import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { SubjectsService } from './subjects.service.js';
import { Roles } from '../../common/auth/roles.decorator.js';
import { RolesGuard } from '../../common/auth/roles.guard.js';
import { createSubjectSchema, type CreateSubjectInput } from './dto/create-subject.schema.js';
import { listSubjectsSchema, type ListSubjectsInput } from './dto/list-subjects.schema.js';
import { assignTeacherSchema, type AssignTeacherInput } from './dto/assign-teacher.schema.js';
import type { User } from '../../generated/prisma/client.js';

@Controller('subjects')
export class SubjectsController {
  constructor(private readonly subjectsService: SubjectsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('PRINCIPAL', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN')
  create(@CurrentUser() user: User, @Body({ schema: createSubjectSchema }) body: CreateSubjectInput) {
    return this.subjectsService.create(user.tenantId, body);
  }

  @Get()
  findAll(@CurrentUser() user: User, @Query({ schema: listSubjectsSchema }) query: ListSubjectsInput) {
    return this.subjectsService.findAll(user.tenantId, query);
  }

  @Get(':id')
  findOne(@CurrentUser() user: User, @Param('id') id: string) {
    return this.subjectsService.findOne(user.tenantId, id);
  }

  @Post('assignments')
  @UseGuards(RolesGuard)
  @Roles('PRINCIPAL', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN')
  assignTeacher(@CurrentUser() user: User, @Body({ schema: assignTeacherSchema }) body: AssignTeacherInput) {
    return this.subjectsService.assignTeacher(user.tenantId, body);
  }

  @Get('assignments/list')
  @UseGuards(RolesGuard)
  @Roles('PRINCIPAL', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN', 'TEACHER')
  listAssignments(@CurrentUser() user: User, @Query('teacherId') teacherId?: string, @Query('classLabel') classLabel?: string) {
    return this.subjectsService.listAssignments(user.tenantId, { teacherId, classLabel });
  }
}
