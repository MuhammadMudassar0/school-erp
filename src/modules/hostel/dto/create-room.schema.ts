import { z } from 'zod';

export const createRoomSchema = z.object({
  building: z.string().min(1),
  roomNumber: z.string().min(1),
  capacity: z.number().int().min(1),
});

export type CreateRoomInput = z.infer<typeof createRoomSchema>;
