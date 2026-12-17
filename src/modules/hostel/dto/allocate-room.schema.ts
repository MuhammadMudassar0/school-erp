import { z } from 'zod';

export const allocateRoomSchema = z.object({
  roomId: z.string().min(1),
  studentId: z.string().min(1),
});

export type AllocateRoomInput = z.infer<typeof allocateRoomSchema>;
