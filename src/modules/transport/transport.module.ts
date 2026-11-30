import { Module } from '@nestjs/common';
import { TransportService } from './transport.service.js';
import { TransportController } from './transport.controller.js';

@Module({
  providers: [TransportService],
  controllers: [TransportController]
})
export class TransportModule {}
