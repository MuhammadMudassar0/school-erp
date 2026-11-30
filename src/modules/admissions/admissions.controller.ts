import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { AdmissionsService } from './admissions.service.js';
import { createAdmissionSchema, type CreateAdmissionInput } from './dto/create-admission.schema.js';
import { listAdmissionsSchema, type ListAdmissionsInput } from './dto/list-admissions.schema.js';
import {
  updateAdmissionStatusSchema,
  type UpdateAdmissionStatusInput,
} from './dto/update-admission-status.schema.js';

@Controller('admissions')
export class AdmissionsController {
  constructor(private readonly admissionsService: AdmissionsService) {}

  @Post()
  create(@Body({ schema: createAdmissionSchema }) body: CreateAdmissionInput) {
    return this.admissionsService.create(body);
  }

  @Get()
  findAll(@Query({ schema: listAdmissionsSchema }) query: ListAdmissionsInput) {
    return this.admissionsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.admissionsService.findOne(id);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body({ schema: updateAdmissionStatusSchema }) body: UpdateAdmissionStatusInput,
  ) {
    return this.admissionsService.updateStatus(id, body.status);
  }
}
