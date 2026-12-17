import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { StudentScopeModule } from './common/auth/student-scope.module.js';
import { SubjectsModule } from './modules/subjects/subjects.module.js';
import { AdmissionsModule } from './modules/admissions/admissions.module.js';
import { SisModule } from './modules/sis/sis.module.js';
import { AttendanceModule } from './modules/attendance/attendance.module.js';
import { ExamsModule } from './modules/exams/exams.module.js';
import { FeesModule } from './modules/fees/fees.module.js';
import { HrModule } from './modules/hr/hr.module.js';
import { LibraryModule } from './modules/library/library.module.js';
import { TransportModule } from './modules/transport/transport.module.js';
import { HostelModule } from './modules/hostel/hostel.module.js';
import { InventoryModule } from './modules/inventory/inventory.module.js';
import { ComplianceModule } from './modules/compliance/compliance.module.js';
import { NotificationsModule } from './modules/notifications/notifications.module.js';
import { AuthModule } from './modules/auth/auth.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'school-erp-api',
    }),
    PrismaModule,
    StudentScopeModule,
    SubjectsModule,
    AdmissionsModule,
    SisModule,
    AttendanceModule,
    ExamsModule,
    FeesModule,
    HrModule,
    LibraryModule,
    TransportModule,
    HostelModule,
    InventoryModule,
    ComplianceModule,
    NotificationsModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
