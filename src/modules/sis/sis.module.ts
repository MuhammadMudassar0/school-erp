import { Module } from '@nestjs/common';
import { SisService } from './sis.service.js';
import { SisController } from './sis.controller.js';

@Module({
  providers: [SisService],
  controllers: [SisController]
})
export class SisModule {}
