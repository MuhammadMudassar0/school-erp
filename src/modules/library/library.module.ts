import { Module } from '@nestjs/common';
import { LibraryService } from './library.service.js';
import { LibraryController } from './library.controller.js';

@Module({
  providers: [LibraryService],
  controllers: [LibraryController]
})
export class LibraryModule {}
