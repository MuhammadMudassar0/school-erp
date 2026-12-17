import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { findOrThrow } from '../../common/prisma/find-or-throw.js';
import type { CreateRouteInput } from './dto/create-route.schema.js';
import type { CreateVehicleInput } from './dto/create-vehicle.schema.js';

@Injectable()
export class TransportService {
  constructor(private readonly prisma: PrismaService) {}

  createRoute(tenantId: string, input: CreateRouteInput) {
    return this.prisma.route.create({ data: { tenantId, name: input.name, stops: input.stops } });
  }

  findAllRoutes(tenantId: string) {
    return this.prisma.route.findMany({
      where: { tenantId },
      include: { vehicles: true },
      orderBy: { name: 'asc' },
    });
  }

  findOneRoute(tenantId: string, id: string) {
    return findOrThrow(
      () => this.prisma.route.findFirst({ where: { id, tenantId }, include: { vehicles: true } }),
      `Route ${id} not found`,
    );
  }

  async createVehicle(tenantId: string, input: CreateVehicleInput) {
    if (input.routeId) {
      await this.findOneRoute(tenantId, input.routeId);
    }
    return this.prisma.vehicle.create({ data: { ...input, tenantId } });
  }

  findAllVehicles(tenantId: string) {
    return this.prisma.vehicle.findMany({ where: { tenantId }, include: { route: true } });
  }
}
