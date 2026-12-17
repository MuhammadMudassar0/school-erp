import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { UserRole } from '../../generated/prisma/enums.js';
import type { User } from '../../generated/prisma/client.js';

@Injectable()
export class StudentScopeService {
  constructor(private readonly prisma: PrismaService) {}

  // null means "not a self-service role" — the caller may see the whole tenant.
  // A STUDENT or PARENT instead gets the exact studentIds they're allowed to see,
  // which may be an empty array (e.g. a STUDENT account with no linked Student yet).
  async ownStudentIds(user: User): Promise<string[] | null> {
    if (user.role === UserRole.STUDENT) {
      const student = await this.prisma.student.findFirst({
        where: { tenantId: user.tenantId, userId: user.id },
        select: { id: true },
      });
      return student ? [student.id] : [];
    }

    if (user.role === UserRole.PARENT) {
      const links = await this.prisma.parentStudentLink.findMany({
        where: { tenantId: user.tenantId, parentUserId: user.id },
        select: { studentId: true },
      });
      return links.map((link) => link.studentId);
    }

    return null;
  }

  // For a findOne-style endpoint: throws unless this user may see this student's records.
  async assertCanAccessStudent(user: User, studentId: string): Promise<void> {
    const scope = await this.ownStudentIds(user);
    if (scope !== null && !scope.includes(studentId)) {
      throw new ForbiddenException("Not allowed to access this student's records");
    }
  }

  // For a findAll-style endpoint: narrows a requested studentId filter to what the
  // caller may see, or — if none was requested — defaults to their own scope.
  // Returns undefined when the caller isn't scoped at all (sees the whole tenant).
  async resolveStudentFilter(user: User, requestedStudentId?: string): Promise<string[] | string | undefined> {
    const scope = await this.ownStudentIds(user);
    if (scope === null) {
      return requestedStudentId;
    }
    if (requestedStudentId) {
      if (!scope.includes(requestedStudentId)) {
        throw new ForbiddenException("Not allowed to access this student's records");
      }
      return requestedStudentId;
    }
    return scope;
  }
}
