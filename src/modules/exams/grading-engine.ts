import { BadRequestException } from '@nestjs/common';

// Generic Pakistani-board percentage bands (A1/A/B/C/D/F), used as the
// default for any LOCAL_BOARD exam. Real BISE boards' exact boundaries vary
// by board and change over time (e.g. the 10-tier scale rolling out for
// SSC/HSSC in 2026-2027) — per-board, date-effective tables are a tracked
// future requirement, not something this default should be mistaken for.
const LOCAL_BOARD_BANDS: ReadonlyArray<{ min: number; grade: string }> = [
  { min: 80, grade: 'A1' },
  { min: 70, grade: 'A' },
  { min: 60, grade: 'B' },
  { min: 50, grade: 'C' },
  { min: 40, grade: 'D' },
  { min: 0, grade: 'F' },
];

// IBCC-aligned O/A-Level grade-to-percentage equivalence, as published for
// cross-comparison with local-board merit lists.
const O_A_LEVEL_EQUIVALENCE: Readonly<Record<string, number>> = {
  'A*': 90,
  A: 85,
  B: 75,
  C: 65,
  D: 55,
  E: 45,
};

export function gradeFromMarks(marks: number, totalMarks: number): string {
  const percentage = (marks / totalMarks) * 100;
  const band = LOCAL_BOARD_BANDS.find((b) => percentage >= b.min);
  return band?.grade ?? 'F';
}

export function equivalencePercentageFor(letterGrade: string): number {
  const percentage = O_A_LEVEL_EQUIVALENCE[letterGrade];
  if (percentage === undefined) {
    throw new BadRequestException(`Unknown O/A-Level grade: ${letterGrade}`);
  }
  return percentage;
}
