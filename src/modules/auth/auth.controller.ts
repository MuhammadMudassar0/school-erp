import { Body, Controller, Get, Post } from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import { AuthService } from './auth.service.js';
import { StudentScopeService } from '../../common/auth/student-scope.service.js';
import { registerSchema, type RegisterInput } from './dto/register.schema.js';
import { loginSchema, type LoginInput } from './dto/login.schema.js';
import type { User } from '../../generated/prisma/client.js';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly studentScope: StudentScopeService,
  ) {}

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
  async me(@CurrentUser() user: User) {
    const linkedStudentIds = await this.studentScope.ownStudentIds(user);
    return {
      id: user.id,
      tenantId: user.tenantId,
      email: user.email,
      phone: user.phone,
      role: user.role,
      // null for roles that aren't self-service scoped (not STUDENT/PARENT).
      linkedStudentIds,
    };
  }
}
