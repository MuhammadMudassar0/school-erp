import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ExamsService } from './exams.service.js';
import { createExamSchema, type CreateExamInput } from './dto/create-exam.schema.js';
import { listExamsSchema, type ListExamsInput } from './dto/list-exams.schema.js';
import { recordResultSchema, type RecordResultInput } from './dto/record-result.schema.js';
import {
  listStudentResultsSchema,
  type ListStudentResultsInput,
} from './dto/list-student-results.schema.js';

@Controller('exams')
export class ExamsController {
  constructor(private readonly examsService: ExamsService) {}

  @Post()
  create(@Body({ schema: createExamSchema }) body: CreateExamInput) {
    return this.examsService.create(body);
  }

  @Get()
  findAll(@Query({ schema: listExamsSchema }) query: ListExamsInput) {
    return this.examsService.findAll(query);
  }

  @Get('results')
  findResultsForStudent(
    @Query({ schema: listStudentResultsSchema }) query: ListStudentResultsInput,
  ) {
    return this.examsService.findResultsForStudent(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.examsService.findOne(id);
  }

  @Post(':id/results')
  recordResult(@Param('id') id: string, @Body({ schema: recordResultSchema }) body: RecordResultInput) {
    return this.examsService.recordResult(id, body);
  }

  @Get(':id/rank-list')
  rankList(@Param('id') id: string) {
    return this.examsService.rankList(id);
  }
}
