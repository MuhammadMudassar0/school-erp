import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { JwtAuth } from './jwt-auth.provider.js';
import './auth-types.augmentation.js';

@Module({
  imports: [
    AuthenticationModule.forRoot({
      accessToken: {
        key: process.env.JWT_SECRET ?? 'dev-only-secret-change-me-32-bytes-minimum',
        issuer: 'school-erp-api',
        audience: 'school-erp-web',
        ttl: '1h',
      },
      refreshToken: false,
    }),
  ],
  providers: [AuthService, JwtAuth],
  controllers: [AuthController],
})
export class AuthModule {}
