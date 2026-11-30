import { z } from 'zod';

export const tenantIdSchema = z.string().min(1);

// Prisma's DateTime columns need an actual Date, not a bare ISO date string.
export const prismaDateSchema = z.iso.date().transform((value) => new Date(value));
