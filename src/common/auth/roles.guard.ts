import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator.js';
import type { User } from '../../generated/prisma/client.js';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const allowedRoles = this.reflector.getAllAndOverride<string[] | undefined>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!allowedRoles) {
      return true;
    }

    // Runs after @nestjs/authentication's global guard, which already
    // rejects an unauthenticated request before this one sees it.
    const user = context.switchToHttp().getRequest<{ user: User }>().user;
    if (!allowedRoles.includes(user.role)) {
      throw new ForbiddenException(`This action requires one of: ${allowedRoles.join(', ')}`);
    }
    return true;
  }
}
