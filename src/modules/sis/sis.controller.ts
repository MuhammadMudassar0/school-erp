import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { SisService } from './sis.service.js';
import { createStudentSchema, type CreateStudentInput } from './dto/create-student.schema.js';
import { updateStudentSchema, type UpdateStudentInput } from './dto/update-student.schema.js';
import { promoteStudentSchema, type PromoteStudentInput } from './dto/promote-student.schema.js';
import { listStudentsSchema, type ListStudentsInput } from './dto/list-students.schema.js';

@Controller('sis/students')
export class SisController {
  constructor(private readonly sisService: SisService) {}

  @Post()
  create(@Body({ schema: createStudentSchema }) body: CreateStudentInput) {
    return this.sisService.create(body);
  }

  @Get()
  findAll(@Query({ schema: listStudentsSchema }) query: ListStudentsInput) {
    return this.sisService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.sisService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body({ schema: updateStudentSchema }) body: UpdateStudentInput) {
    return this.sisService.update(id, body);
  }

  @Patch(':id/promote')
  promote(@Param('id') id: string, @Body({ schema: promoteStudentSchema }) body: PromoteStudentInput) {
    return this.sisService.promote(id, body);
  }

  @Patch(':id/graduate')
  graduate(@Param('id') id: string) {
    return this.sisService.graduate(id);
  }

  @Patch(':id/transfer-out')
  transferOut(@Param('id') id: string) {
    return this.sisService.transferOut(id);
  }
}
