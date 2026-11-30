import { NotFoundException } from '@nestjs/common';

export async function findOrThrow<T>(
  finder: () => Promise<T | null>,
  notFoundMessage: string,
): Promise<T> {
  const result = await finder();
  if (!result) {
    throw new NotFoundException(notFoundMessage);
  }
  return result;
}
