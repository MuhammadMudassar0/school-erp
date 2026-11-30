import { NotFoundException } from '@nestjs/common';
import { findOrThrow } from './find-or-throw.js';

describe('findOrThrow', () => {
  it('returns the result when the finder resolves to a value', async () => {
    const result = await findOrThrow(() => Promise.resolve({ id: '1' }), 'not found');
    expect(result).toEqual({ id: '1' });
  });

  it('throws NotFoundException with the given message when the finder resolves to null', async () => {
    await expect(findOrThrow(() => Promise.resolve(null), 'Thing 1 not found')).rejects.toThrow(
      NotFoundException,
    );
    await expect(findOrThrow(() => Promise.resolve(null), 'Thing 1 not found')).rejects.toThrow(
      'Thing 1 not found',
    );
  });
});
