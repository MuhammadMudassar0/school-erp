import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { findOrThrow } from '../../common/prisma/find-or-throw.js';
import { StudentScopeService } from '../../common/auth/student-scope.service.js';
import { ExamScheme } from '../../generated/prisma/enums.js';
import { gradeFromMarks, equivalencePercentageFor } from './grading-engine.js';
import type { User } from '../../generated/prisma/client.js';
import type { CreateExamInput } from './dto/create-exam.schema.js';
import type { RecordResultInput } from './dto/record-result.schema.js';
import type { ListStudentResultsInput } from './dto/list-student-results.schema.js';

@Injectable()
export class ExamsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly studentScope: StudentScopeService,
  ) {}

  create(tenantId: string, input: CreateExamInput) {
    return this.prisma.exam.create({ data: { ...input, tenantId } });
  }

  findAll(tenantId: string) {
    return this.prisma.exam.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });
  }

  findOne(tenantId: string, id: string) {
    return findOrThrow(
      () => this.prisma.exam.findFirst({ where: { id, tenantId } }),
      `Exam ${id} not found`,
    );
  }

  async recordResult(tenantId: string, examId: string, input: RecordResultInput) {
    const exam = await this.findOne(tenantId, examId);
    const resolved = this.resolveResult(exam, input);

    return this.prisma.examResult.upsert({
      where: { examId_studentId: { examId, studentId: input.studentId } },
      create: { tenantId: exam.tenantId, examId, studentId: input.studentId, ...resolved },
      update: resolved,
    });
  }

  // The rank list for an exam: every result ordered by a scheme-appropriate
  // comparable score (percentage for LOCAL_BOARD, IBCC equivalence for
  // O_A_LEVEL) so the two schemes stay independently rankable without being
  // forced onto one scale.
  async rankList(tenantId: string, examId: string) {
    const exam = await this.findOne(tenantId, examId);
    const results = await this.prisma.examResult.findMany({ where: { examId } });

    const withScore = results.map((result) => ({
      ...result,
      score: this.round2(
        exam.scheme === ExamScheme.LOCAL_BOARD
          ? ((result.marks ?? 0) / (exam.totalMarks ?? 1)) * 100
          : result.equivalentPercentage ?? 0,
      ),
    }));

    return withScore.sort((a, b) => b.score - a.score);
  }

  async findResultsForStudent(user: User, query: ListStudentResultsInput) {
    const studentFilter = await this.studentScope.resolveStudentFilter(user, query.studentId);
    if (!studentFilter) {
      throw new BadRequestException('studentId is required');
    }

    return this.prisma.examResult.findMany({
      where: {
        tenantId: user.tenantId,
        studentId: Array.isArray(studentFilter) ? { in: studentFilter } : studentFilter,
      },
      include: { exam: true },
      orderBy: { exam: { createdAt: 'desc' } },
    });
  }

  private round2(value: number): number {
    return Math.round(value * 100) / 100;
  }

  private resolveResult(exam: { scheme: ExamScheme; totalMarks: number | null }, input: RecordResultInput) {
    if (exam.scheme === ExamScheme.LOCAL_BOARD) {
      if (input.marks === undefined) {
        throw new BadRequestException('This exam requires marks, not a letterGrade');
      }
      if (exam.totalMarks === null) {
        throw new BadRequestException('Exam is missing totalMarks, cannot resolve a grade');
      }
      return { marks: input.marks, grade: gradeFromMarks(input.marks, exam.totalMarks) };
    }

    if (input.letterGrade === undefined) {
      throw new BadRequestException('This exam requires a letterGrade, not marks');
    }
    return {
      letterGrade: input.letterGrade,
      grade: input.letterGrade,
      equivalentPercentage: equivalencePercentageFor(input.letterGrade),
    };
  }
}
