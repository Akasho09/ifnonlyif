-- CreateEnum
CREATE TYPE "AppraisalStatus" AS ENUM ('ASSIGNED', 'SELF_ASSESSED', 'EVALUATED');

-- AlterTable
ALTER TABLE "Employee" ADD COLUMN     "personal" TEXT;
