import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { PrismaService } from '../../prisma/prisma.service.js';
import { findOrThrow } from '../../common/prisma/find-or-throw.js';
import type { RegisterInput } from './dto/register.schema.js';
import type { LoginInput } from './dto/login.schema.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  async register(input: RegisterInput) {
    await findOrThrow(
      () => this.prisma.tenant.findUnique({ where: { id: input.tenantId } }),
      `Tenant ${input.tenantId} not found`,
    );

    const existing = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw new ConflictException(`An account with email ${input.email} already exists`);
    }

    const passwordHash = await this.passwordHasher.hash(input.password);
    const user = await this.prisma.user.create({
      data: {
        tenantId: input.tenantId,
        email: input.email,
        passwordHash,
        role: input.role,
        phone: input.phone,
      },
    });

    return this.issueTokensFor(user);
  }

  async login(input: LoginInput) {
    const user = await this.prisma.user.findUnique({ where: { email: input.email } });
    const valid = await this.passwordHasher.verify(input.password, user?.passwordHash);
    if (!valid || !user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.issueTokensFor(user, 'password');
  }

  private async issueTokensFor(user: { id: string }, method?: string) {
    const tokens = await this.tokens.issue(user.id, method ? { method } : undefined);
    return { ...tokens };
  }
}
