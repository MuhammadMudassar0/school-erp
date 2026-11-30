-- CreateEnum
CREATE TYPE "ExamScheme" AS ENUM ('LOCAL_BOARD', 'O_A_LEVEL');

-- AlterTable
ALTER TABLE "Exam" ADD COLUMN     "scheme" "ExamScheme" NOT NULL DEFAULT 'LOCAL_BOARD',
ADD COLUMN     "totalMarks" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "ExamResult" ADD COLUMN     "letterGrade" TEXT,
ADD COLUMN     "equivalentPercentage" DOUBLE PRECISION,
ALTER COLUMN     "marks" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "Exam_tenantId_idx" ON "Exam"("tenantId");

-- CreateIndex
CREATE UNIQUE INDEX "ExamResult_examId_studentId_key" ON "ExamResult"("examId", "studentId");
