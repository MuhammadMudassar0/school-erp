import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { HostelService } from './hostel.service.js';
import { Roles } from '../../common/auth/roles.decorator.js';
import { RolesGuard } from '../../common/auth/roles.guard.js';
import { createRoomSchema, type CreateRoomInput } from './dto/create-room.schema.js';
import { allocateRoomSchema, type AllocateRoomInput } from './dto/allocate-room.schema.js';
import { listAllocationsSchema, type ListAllocationsInput } from './dto/list-allocations.schema.js';
import type { User } from '../../generated/prisma/client.js';

const HOSTEL_ADMIN_ROLES = ['PRINCIPAL', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN'] as const;

@Controller('hostel')
export class HostelController {
  constructor(private readonly hostelService: HostelService) {}

  @Post('rooms')
  @UseGuards(RolesGuard)
  @Roles(...HOSTEL_ADMIN_ROLES)
  create(@CurrentUser() user: User, @Body({ schema: createRoomSchema }) body: CreateRoomInput) {
    return this.hostelService.create(user.tenantId, body);
  }

  @Get('rooms')
  @UseGuards(RolesGuard)
  @Roles('TEACHER', ...HOSTEL_ADMIN_ROLES)
  findAllRooms(@CurrentUser() user: User) {
    return this.hostelService.findAllRooms(user.tenantId);
  }

  @Get('rooms/:id')
  @UseGuards(RolesGuard)
  @Roles('TEACHER', ...HOSTEL_ADMIN_ROLES)
  findOneRoom(@CurrentUser() user: User, @Param('id') id: string) {
    return this.hostelService.findOneRoom(user.tenantId, id);
  }

  @Post('allocations')
  @UseGuards(RolesGuard)
  @Roles(...HOSTEL_ADMIN_ROLES)
  allocate(@CurrentUser() user: User, @Body({ schema: allocateRoomSchema }) body: AllocateRoomInput) {
    return this.hostelService.allocate(user.tenantId, body);
  }

  @Post('allocations/:id/vacate')
  @UseGuards(RolesGuard)
  @Roles(...HOSTEL_ADMIN_ROLES)
  vacate(@CurrentUser() user: User, @Param('id') id: string) {
    return this.hostelService.vacate(user.tenantId, id);
  }

  // Scoped internally: a STUDENT/PARENT sees only their own allocation history.
  @Get('allocations')
  listAllocations(@CurrentUser() user: User, @Query({ schema: listAllocationsSchema }) query: ListAllocationsInput) {
    return this.hostelService.listAllocations(user, query);
  }
}
