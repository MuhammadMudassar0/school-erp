import { Module } from '@nestjs/common';
import { HostelService } from './hostel.service.js';
import { HostelController } from './hostel.controller.js';

@Module({
  providers: [HostelService],
  controllers: [HostelController]
})
export class HostelModule {}
