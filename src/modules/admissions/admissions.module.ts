import { Module } from '@nestjs/common';
import { AdmissionsService } from './admissions.service.js';
import { AdmissionsController } from './admissions.controller.js';

@Module({
  providers: [AdmissionsService],
  controllers: [AdmissionsController]
})
export class AdmissionsModule {}
