import { Global, Module } from '@nestjs/common';
import { StudentScopeService } from './student-scope.service.js';

// Global: every module that lists or looks up a student-linked record
// (attendance, fees, exams, library checkouts, hostel allocations) needs
// this, so it's provided tenant-wide instead of re-imported everywhere.
@Global()
@Module({
  providers: [StudentScopeService],
  exports: [StudentScopeService],
})
export class StudentScopeModule {}
