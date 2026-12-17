import { z } from 'zod';

export const createVehicleSchema = z.object({
  plateNumber: z.string().min(1),
  capacity: z.number().int().min(1),
  driverName: z.string().min(1),
  routeId: z.string().min(1).optional(),
});

export type CreateVehicleInput = z.infer<typeof createVehicleSchema>;
