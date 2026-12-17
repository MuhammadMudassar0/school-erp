import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { vi } from 'vitest';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { AuthService } from './auth.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';

describe('AuthService', () => {
  let service: AuthService;
  const tx = {
    user: { create: vi.fn() },
    student: { update: vi.fn() },
    parentStudentLink: { createMany: vi.fn() },
  };
  const prisma = {
    tenant: { findUnique: vi.fn() },
    user: { findUnique: vi.fn(), create: vi.fn() },
    student: { findFirst: vi.fn(), count: vi.fn() },
    $transaction: vi.fn((fn: (tx: unknown) => unknown) => fn(tx)),
  };
  const hashMock = vi.fn();
  const verifyMock = vi.fn();
  const issueMock = vi.fn();
  const passwordHasher = { hash: hashMock, verify: verifyMock } as unknown as PasswordHasher;
  const tokens = { issue: issueMock } as unknown as TokenService;

  beforeEach(async () => {
    vi.clearAllMocks();
    prisma.$transaction.mockImplementation((fn: (tx: unknown) => unknown) => fn(tx));
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: PasswordHasher, useValue: passwordHasher },
        { provide: TokenService, useValue: tokens },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  describe('register', () => {
    it('creates a user and issues tokens', async () => {
      prisma.tenant.findUnique.mockResolvedValue({ id: 't1' });
      prisma.user.findUnique.mockResolvedValue(null);
      hashMock.mockResolvedValue('hashed');
      tx.user.create.mockResolvedValue({ id: 'u1' });
      issueMock.mockResolvedValue({ accessToken: 'tok', expiresIn: 3600 });

      const result = await service.register({
        tenantId: 't1',
        email: 'a@b.com',
        password: 'longenoughpassword',
        role: 'TEACHER',
      } as never);

      expect(result).toEqual({ accessToken: 'tok', expiresIn: 3600 });
      expect(issueMock).toHaveBeenCalledWith('u1', undefined);
    });

    it('rejects a duplicate email', async () => {
      prisma.tenant.findUnique.mockResolvedValue({ id: 't1' });
      prisma.user.findUnique.mockResolvedValue({ id: 'existing' });

      await expect(
        service.register({ tenantId: 't1', email: 'a@b.com', password: 'x', role: 'TEACHER' } as never),
      ).rejects.toThrow(ConflictException);
      expect(prisma.user.create).not.toHaveBeenCalled();
    });

    it('rejects an unknown tenant', async () => {
      prisma.tenant.findUnique.mockResolvedValue(null);

      await expect(
        service.register({ tenantId: 'missing', email: 'a@b.com', password: 'x', role: 'TEACHER' } as never),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('login', () => {
    it('issues tokens for a correct password', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 'u1', passwordHash: 'hashed' });
      verifyMock.mockResolvedValue(true);
      issueMock.mockResolvedValue({ accessToken: 'tok', expiresIn: 3600 });

      const result = await service.login({ email: 'a@b.com', password: 'correct' });

      expect(result).toEqual({ accessToken: 'tok', expiresIn: 3600 });
      expect(issueMock).toHaveBeenCalledWith('u1', { method: 'password' });
    });

    it('rejects a wrong password without revealing which part was wrong', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 'u1', passwordHash: 'hashed' });
      verifyMock.mockResolvedValue(false);

      await expect(service.login({ email: 'a@b.com', password: 'wrong' })).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('rejects an unknown email the same way as a wrong password', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      verifyMock.mockResolvedValue(false);

      await expect(
        service.login({ email: 'nobody@nowhere.com', password: 'whatever' }),
      ).rejects.toThrow(UnauthorizedException);
      expect(verifyMock).toHaveBeenCalledWith('whatever', undefined);
    });
  });
});
