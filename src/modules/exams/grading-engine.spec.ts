import { BadRequestException } from '@nestjs/common';
import { gradeFromMarks, equivalencePercentageFor } from './grading-engine.js';

describe('gradeFromMarks', () => {
  it.each([
    [95, 100, 'A1'],
    [80, 100, 'A1'],
    [75, 100, 'A'],
    [65, 100, 'B'],
    [55, 100, 'C'],
    [45, 100, 'D'],
    [30, 100, 'F'],
    [38, 50, 'A'], // 76%
  ])('marks=%s/%s -> %s', (marks, total, expected) => {
    expect(gradeFromMarks(marks, total)).toBe(expected);
  });
});

describe('equivalencePercentageFor', () => {
  it.each([
    ['A*', 90],
    ['A', 85],
    ['B', 75],
    ['C', 65],
    ['D', 55],
    ['E', 45],
  ])('%s -> %s', (grade, expected) => {
    expect(equivalencePercentageFor(grade)).toBe(expected);
  });

  it('rejects an unknown grade', () => {
    expect(() => equivalencePercentageFor('Z')).toThrow(BadRequestException);
  });
});
