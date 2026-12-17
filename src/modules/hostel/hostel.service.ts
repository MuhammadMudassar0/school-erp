import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { findOrThrow } from '../../common/prisma/find-or-throw.js';
import { StudentScopeService } from '../../common/auth/student-scope.service.js';
import type { User } from '../../generated/prisma/client.js';
import type { CreateRoomInput } from './dto/create-room.schema.js';
import type { AllocateRoomInput } from './dto/allocate-room.schema.js';
import type { ListAllocationsInput } from './dto/list-allocations.schema.js';

@Injectable()
export class HostelService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly studentScope: StudentScopeService,
  ) {}

  create(tenantId: string, input: CreateRoomInput) {
    return this.prisma.room.create({ data: { ...input, tenantId } });
  }

  async findAllRooms(tenantId: string) {
    const rooms = await this.prisma.room.findMany({
      where: { tenantId },
      include: { _count: { select: { allocations: { where: { vacatedAt: null } } } } },
      orderBy: [{ building: 'asc' }, { roomNumber: 'asc' }],
    });
    return rooms.map(({ _count, ...room }) => ({ ...room, occupied: _count.allocations }));
  }

  findOneRoom(tenantId: string, id: string) {
    return findOrThrow(() => this.prisma.room.findFirst({ where: { id, tenantId } }), `Room ${id} not found`);
  }

  async allocate(tenantId: string, input: AllocateRoomInput) {
    const room = await this.findOneRoom(tenantId, input.roomId);
    const occupied = await this.prisma.roomAllocation.count({
      where: { roomId: input.roomId, vacatedAt: null },
    });
    if (occupied >= room.capacity) {
      throw new BadRequestException(`Room ${room.roomNumber} is at full capacity`);
    }

    return this.prisma.roomAllocation.create({
      data: { tenantId, roomId: input.roomId, studentId: input.studentId },
    });
  }

  async vacate(tenantId: string, allocationId: string) {
    const allocation = await findOrThrow(
      () => this.prisma.roomAllocation.findFirst({ where: { id: allocationId, tenantId } }),
      `Room allocation ${allocationId} not found`,
    );
    if (allocation.vacatedAt) {
      throw new BadRequestException('This allocation has already been vacated');
    }
    return this.prisma.roomAllocation.update({
      where: { id: allocationId },
      data: { vacatedAt: new Date() },
    });
  }

  async listAllocations(user: User, query: ListAllocationsInput) {
    const studentFilter = await this.studentScope.resolveStudentFilter(user, query.studentId);

    return this.prisma.roomAllocation.findMany({
      where: {
        tenantId: user.tenantId,
        ...(studentFilter
          ? Array.isArray(studentFilter)
            ? { studentId: { in: studentFilter } }
            : { studentId: studentFilter }
          : {}),
        ...(query.roomId ? { roomId: query.roomId } : {}),
      },
      include: { room: true },
      orderBy: { allocatedAt: 'desc' },
    });
  }
}
