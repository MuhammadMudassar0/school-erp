import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { TransportService } from './transport.service.js';
import { Roles } from '../../common/auth/roles.decorator.js';
import { RolesGuard } from '../../common/auth/roles.guard.js';
import { createRouteSchema, type CreateRouteInput } from './dto/create-route.schema.js';
import { createVehicleSchema, type CreateVehicleInput } from './dto/create-vehicle.schema.js';
import type { User } from '../../generated/prisma/client.js';

const TRANSPORT_ADMIN_ROLES = ['PRINCIPAL', 'CAMPUS_ADMIN', 'TRUST_ADMIN', 'SUPER_ADMIN'] as const;

@Controller('transport')
export class TransportController {
  constructor(private readonly transportService: TransportService) {}

  @Post('routes')
  @UseGuards(RolesGuard)
  @Roles(...TRANSPORT_ADMIN_ROLES)
  createRoute(@CurrentUser() user: User, @Body({ schema: createRouteSchema }) body: CreateRouteInput) {
    return this.transportService.createRoute(user.tenantId, body);
  }

  // Routes/vehicles aren't sensitive — any signed-in tenant member (including
  // a parent checking a pickup stop) can view them.
  @Get('routes')
  findAllRoutes(@CurrentUser() user: User) {
    return this.transportService.findAllRoutes(user.tenantId);
  }

  @Get('routes/:id')
  findOneRoute(@CurrentUser() user: User, @Param('id') id: string) {
    return this.transportService.findOneRoute(user.tenantId, id);
  }

  @Post('vehicles')
  @UseGuards(RolesGuard)
  @Roles(...TRANSPORT_ADMIN_ROLES)
  createVehicle(@CurrentUser() user: User, @Body({ schema: createVehicleSchema }) body: CreateVehicleInput) {
    return this.transportService.createVehicle(user.tenantId, body);
  }

  @Get('vehicles')
  findAllVehicles(@CurrentUser() user: User) {
    return this.transportService.findAllVehicles(user.tenantId);
  }
}
