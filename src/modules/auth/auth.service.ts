import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { PrismaService } from '../../prisma/prisma.service.js';
import { findOrThrow } from '../../common/prisma/find-or-throw.js';
import { UserRole } from '../../generated/prisma/enums.js';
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

    if (input.role === UserRole.STUDENT && input.studentId) {
      await this.assertStudentIsUnlinked(input.tenantId, input.studentId);
    }
    if (input.role === UserRole.PARENT && input.childStudentIds?.length) {
      await this.assertStudentsBelongToTenant(input.tenantId, input.childStudentIds);
    }

    const passwordHash = await this.passwordHasher.hash(input.password);
    const user = await this.prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          tenantId: input.tenantId,
          email: input.email,
          passwordHash,
          role: input.role,
          phone: input.phone,
        },
      });

      if (input.role === UserRole.STUDENT && input.studentId) {
        await tx.student.update({ where: { id: input.studentId }, data: { userId: created.id } });
      }
      if (input.role === UserRole.PARENT && input.childStudentIds?.length) {
        await tx.parentStudentLink.createMany({
          data: input.childStudentIds.map((studentId) => ({
            tenantId: input.tenantId,
            parentUserId: created.id,
            studentId,
          })),
        });
      }

      return created;
    });

    return this.issueTokensFor(user);
  }

  private async assertStudentIsUnlinked(tenantId: string, studentId: string) {
    const student = await findOrThrow(
      () => this.prisma.student.findFirst({ where: { id: studentId, tenantId } }),
      `Student ${studentId} not found`,
    );
    if (student.userId) {
      throw new ConflictException(`Student ${studentId} already has a linked login`);
    }
  }

  private async assertStudentsBelongToTenant(tenantId: string, studentIds: string[]) {
    const count = await this.prisma.student.count({ where: { id: { in: studentIds }, tenantId } });
    if (count !== studentIds.length) {
      throw new BadRequestException('One or more childStudentIds are invalid for this tenant');
    }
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
