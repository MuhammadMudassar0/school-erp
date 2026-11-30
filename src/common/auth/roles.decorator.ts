import { SetMetadata } from '@nestjs/common';
import type { UserRole } from '../../generated/prisma/enums.js';

export const ROLES_KEY = 'roles';

// Applies on top of the global auth requirement (every route already needs
// a signed-in user) to further restrict a route to specific roles. A route
// with no @Roles() stays open to any authenticated tenant member.
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
