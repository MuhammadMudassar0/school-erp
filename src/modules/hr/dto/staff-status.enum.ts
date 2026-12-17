import { z } from 'zod';

export const staffStatusEnum = z.enum(['ACTIVE', 'ON_LEAVE', 'TERMINATED']);
