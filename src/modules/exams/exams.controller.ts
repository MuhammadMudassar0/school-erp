import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { ExamsService } from './exams.service.js';
import { Roles } from '../../common/auth/roles.decorator.js';
import { RolesGuard } from '../../common/auth/roles.guard.js';
import { createExamSchema, type CreateExamInput } from './dto/create-exam.schema.js';
import { recordResultSchema, type RecordResultInput } from './dto/record-result.schema.js';
import {
  listStudentResultsSchema,
  type ListStudentResultsInput,
} from './dto/list-student-results.schema.js';
import type { User } from '../../generated/prisma/client.js';

@Controller('exams')
export class ExamsController {
  constructor(private readonly examsService: ExamsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('TEACHER', 'PRINCIPAL', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN')
  create(@CurrentUser() user: User, @Body({ schema: createExamSchema }) body: CreateExamInput) {
    return this.examsService.create(user.tenantId, body);
  }

  @Get()
  findAll(@CurrentUser() user: User) {
    return this.examsService.findAll(user.tenantId);
  }

  @Get('results')
  findResultsForStudent(
    @CurrentUser() user: User,
    @Query({ schema: listStudentResultsSchema }) query: ListStudentResultsInput,
  ) {
    return this.examsService.findResultsForStudent(user, query);
  }

  @Get(':id')
  findOne(@CurrentUser() user: User, @Param('id') id: string) {
    return this.examsService.findOne(user.tenantId, id);
  }

  @Post(':id/results')
  @UseGuards(RolesGuard)
  @Roles('TEACHER', 'PRINCIPAL', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN')
  recordResult(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body({ schema: recordResultSchema }) body: RecordResultInput,
  ) {
    return this.examsService.recordResult(user.tenantId, id, body);
  }

  // Exposes every student's result for this exam — never self-service.
  @Get(':id/rank-list')
  @UseGuards(RolesGuard)
  @Roles('TEACHER', 'PRINCIPAL', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN')
  rankList(@CurrentUser() user: User, @Param('id') id: string) {
    return this.examsService.rankList(user.tenantId, id);
  }
}
