import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { AttendanceService } from './attendance.service.js';
import { Roles } from '../../common/auth/roles.decorator.js';
import { RolesGuard } from '../../common/auth/roles.guard.js';
import { markAttendanceSchema, type MarkAttendanceInput } from './dto/mark-attendance.schema.js';
import {
  markBulkAttendanceSchema,
  type MarkBulkAttendanceInput,
} from './dto/mark-bulk-attendance.schema.js';
import { listAttendanceSchema, type ListAttendanceInput } from './dto/list-attendance.schema.js';
import {
  attendanceSummarySchema,
  type AttendanceSummaryInput,
} from './dto/attendance-summary.schema.js';
import type { User } from '../../generated/prisma/client.js';

@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('TEACHER', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN')
  mark(@CurrentUser() user: User, @Body({ schema: markAttendanceSchema }) body: MarkAttendanceInput) {
    return this.attendanceService.mark(user.tenantId, body);
  }

  @Post('bulk')
  @UseGuards(RolesGuard)
  @Roles('TEACHER', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN')
  markBulk(
    @CurrentUser() user: User,
    @Body({ schema: markBulkAttendanceSchema }) body: MarkBulkAttendanceInput,
  ) {
    return this.attendanceService.markBulk(user.tenantId, body);
  }

  @Get('summary')
  summary(@CurrentUser() user: User, @Query({ schema: attendanceSummarySchema }) query: AttendanceSummaryInput) {
    return this.attendanceService.summary(user.tenantId, query);
  }

  @Get()
  findAll(@CurrentUser() user: User, @Query({ schema: listAttendanceSchema }) query: ListAttendanceInput) {
    return this.attendanceService.findAll(user.tenantId, query);
  }

  @Get(':id')
  findOne(@CurrentUser() user: User, @Param('id') id: string) {
    return this.attendanceService.findOne(user.tenantId, id);
  }
}
