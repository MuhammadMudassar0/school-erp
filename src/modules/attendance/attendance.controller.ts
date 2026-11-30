import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { AttendanceService } from './attendance.service.js';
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

@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post()
  mark(@Body({ schema: markAttendanceSchema }) body: MarkAttendanceInput) {
    return this.attendanceService.mark(body);
  }

  @Post('bulk')
  markBulk(@Body({ schema: markBulkAttendanceSchema }) body: MarkBulkAttendanceInput) {
    return this.attendanceService.markBulk(body);
  }

  @Get('summary')
  summary(@Query({ schema: attendanceSummarySchema }) query: AttendanceSummaryInput) {
    return this.attendanceService.summary(query);
  }

  @Get()
  findAll(@Query({ schema: listAttendanceSchema }) query: ListAttendanceInput) {
    return this.attendanceService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.attendanceService.findOne(id);
  }
}
