import { Body, Controller, Get, Post } from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import { AuthService } from './auth.service.js';
import { registerSchema, type RegisterInput } from './dto/register.schema.js';
import { loginSchema, type LoginInput } from './dto/login.schema.js';
import type { User } from '../../generated/prisma/client.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  register(@Body({ schema: registerSchema }) body: RegisterInput) {
    return this.authService.register(body);
  }

  @Public()
  @Post('login')
  login(@Body({ schema: loginSchema }) body: LoginInput) {
    return this.authService.login(body);
  }

  @Get('me')
  me(@CurrentUser() user: User) {
    return { id: user.id, tenantId: user.tenantId, email: user.email, phone: user.phone, role: user.role };
  }
}
