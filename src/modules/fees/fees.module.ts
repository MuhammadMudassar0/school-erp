import { Module } from '@nestjs/common';
import { FeesService } from './fees.service.js';
import { FeesController } from './fees.controller.js';

@Module({
  providers: [FeesService],
  controllers: [FeesController],
})
export class FeesModule {}
