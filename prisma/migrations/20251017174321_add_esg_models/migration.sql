-- CreateEnum
CREATE TYPE "org_size" AS ENUM ('MICRO', 'SMALL', 'MEDIUM', 'LARGE', 'ENTERPRISE');

-- CreateEnum
CREATE TYPE "esg_pillar" AS ENUM ('ENVIRONMENTAL', 'SOCIAL', 'GOVERNANCE', 'INTEGRATED');

-- CreateEnum
CREATE TYPE "framework" AS ENUM ('SASB', 'GRI', 'ODS', 'CDP', 'TCFD', 'ISO', 'UNGC', 'CUSTOM');

-- CreateEnum
CREATE TYPE "diagnostic_status" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'REVIEWED');

-- CreateEnum
CREATE TYPE "action_status" AS ENUM ('PLANNED', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "task_status" AS ENUM ('TODO', 'IN_PROGRESS', 'BLOCKED', 'COMPLETED');

-- CreateEnum
CREATE TYPE "priority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "frequency" AS ENUM ('DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'SEMIANNUAL', 'ANNUAL');

-- CreateEnum
CREATE TYPE "training_type" AS ENUM ('WORKSHOP', 'ONLINE', 'SEMINAR', 'CONFERENCE', 'CERTIFICATION', 'AWARENESS');

-- CreateEnum
CREATE TYPE "training_status" AS ENUM ('SCHEDULED', 'ONGOING', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "reg_type" AS ENUM ('LAW', 'REGULATION', 'STANDARD', 'CERTIFICATION', 'GUIDELINE', 'BEST_PRACTICE');

-- CreateEnum
CREATE TYPE "reg_status" AS ENUM ('PENDING', 'IN_ANALYSIS', 'IN_PROGRESS', 'COMPLIANT', 'NON_COMPLIANT');

-- CreateEnum
CREATE TYPE "report_type" AS ENUM ('MONTHLY', 'QUARTERLY', 'SEMIANNUAL', 'ANNUAL', 'SUSTAINABILITY', 'IMPACT', 'CUSTOM');

-- CreateEnum
CREATE TYPE "report_status" AS ENUM ('DRAFT', 'REVIEW', 'APPROVED', 'PUBLISHED');

-- CreateTable
CREATE TABLE "organizations" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "sector" VARCHAR(100),
    "size" "org_size" NOT NULL DEFAULT 'MEDIUM',
    "country" VARCHAR(2) NOT NULL DEFAULT 'BR',
    "website" VARCHAR(255),
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "organizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "esg_diagnostics" (
    "id" SERIAL NOT NULL,
    "organizationId" INTEGER NOT NULL,
    "pillar" "esg_pillar" NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT,
    "score" INTEGER,
    "status" "diagnostic_status" NOT NULL DEFAULT 'PENDING',
    "gaps" TEXT,
    "recommendations" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "esg_diagnostics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "esg_indicators" (
    "id" SERIAL NOT NULL,
    "organizationId" INTEGER NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "pillar" "esg_pillar" NOT NULL,
    "framework" "framework",
    "code" VARCHAR(50),
    "description" TEXT,
    "unit" VARCHAR(50),
    "target" DECIMAL(15,2),
    "currentValue" DECIMAL(15,2),
    "frequency" "frequency" NOT NULL DEFAULT 'MONTHLY',
    "priority" "priority" NOT NULL DEFAULT 'MEDIUM',
    "responsible" VARCHAR(100),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "esg_indicators_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "indicator_measurements" (
    "id" SERIAL NOT NULL,
    "indicatorId" INTEGER NOT NULL,
    "value" DECIMAL(15,2) NOT NULL,
    "period" DATE NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "indicator_measurements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "esg_actions" (
    "id" SERIAL NOT NULL,
    "organizationId" INTEGER NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "pillar" "esg_pillar" NOT NULL,
    "ods" VARCHAR(50),
    "status" "action_status" NOT NULL DEFAULT 'PLANNED',
    "priority" "priority" NOT NULL DEFAULT 'MEDIUM',
    "startDate" DATE,
    "endDate" DATE,
    "budget" DECIMAL(12,2),
    "impact" TEXT,
    "responsible" VARCHAR(100),
    "department" VARCHAR(100),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "esg_actions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "action_tasks" (
    "id" SERIAL NOT NULL,
    "actionId" INTEGER NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "status" "task_status" NOT NULL DEFAULT 'TODO',
    "dueDate" DATE,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "action_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "esg_committees" (
    "id" SERIAL NOT NULL,
    "organizationId" INTEGER NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "departments" TEXT NOT NULL,
    "leader" VARCHAR(100),
    "members" TEXT NOT NULL,
    "meetingFreq" "frequency" NOT NULL DEFAULT 'MONTHLY',
    "nextMeeting" DATE,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "esg_committees_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "committee_meetings" (
    "id" SERIAL NOT NULL,
    "committeeId" INTEGER NOT NULL,
    "date" DATE NOT NULL,
    "agenda" TEXT,
    "minutes" TEXT,
    "decisions" TEXT,
    "nextSteps" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "committee_meetings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "esg_trainings" (
    "id" SERIAL NOT NULL,
    "organizationId" INTEGER NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "pillar" "esg_pillar" NOT NULL,
    "type" "training_type" NOT NULL DEFAULT 'WORKSHOP',
    "startDate" DATE,
    "duration" INTEGER,
    "instructor" VARCHAR(100),
    "capacity" INTEGER,
    "enrolled" INTEGER NOT NULL DEFAULT 0,
    "status" "training_status" NOT NULL DEFAULT 'SCHEDULED',
    "materials" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "esg_trainings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "regulation_alerts" (
    "id" SERIAL NOT NULL,
    "organizationId" INTEGER NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT NOT NULL,
    "type" "reg_type" NOT NULL DEFAULT 'LAW',
    "region" VARCHAR(50) NOT NULL,
    "effectiveDate" DATE,
    "deadline" DATE,
    "impact" "priority" NOT NULL DEFAULT 'MEDIUM',
    "status" "reg_status" NOT NULL DEFAULT 'PENDING',
    "sourceUrl" VARCHAR(500),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "regulation_alerts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "esg_reports" (
    "id" SERIAL NOT NULL,
    "organizationId" INTEGER NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "type" "report_type" NOT NULL DEFAULT 'ANNUAL',
    "framework" "framework",
    "period" VARCHAR(50) NOT NULL,
    "status" "report_status" NOT NULL DEFAULT 'DRAFT',
    "content" TEXT,
    "fileUrl" VARCHAR(500),
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "esg_reports_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "esg_diagnostics_organizationId_idx" ON "esg_diagnostics"("organizationId");

-- CreateIndex
CREATE INDEX "esg_diagnostics_pillar_idx" ON "esg_diagnostics"("pillar");

-- CreateIndex
CREATE INDEX "esg_indicators_organizationId_idx" ON "esg_indicators"("organizationId");

-- CreateIndex
CREATE INDEX "esg_indicators_pillar_idx" ON "esg_indicators"("pillar");

-- CreateIndex
CREATE INDEX "esg_indicators_framework_idx" ON "esg_indicators"("framework");

-- CreateIndex
CREATE INDEX "indicator_measurements_indicatorId_idx" ON "indicator_measurements"("indicatorId");

-- CreateIndex
CREATE INDEX "indicator_measurements_period_idx" ON "indicator_measurements"("period");

-- CreateIndex
CREATE INDEX "esg_actions_organizationId_idx" ON "esg_actions"("organizationId");

-- CreateIndex
CREATE INDEX "esg_actions_pillar_idx" ON "esg_actions"("pillar");

-- CreateIndex
CREATE INDEX "esg_actions_status_idx" ON "esg_actions"("status");

-- CreateIndex
CREATE INDEX "action_tasks_actionId_idx" ON "action_tasks"("actionId");

-- CreateIndex
CREATE INDEX "esg_committees_organizationId_idx" ON "esg_committees"("organizationId");

-- CreateIndex
CREATE INDEX "committee_meetings_committeeId_idx" ON "committee_meetings"("committeeId");

-- CreateIndex
CREATE INDEX "esg_trainings_organizationId_idx" ON "esg_trainings"("organizationId");

-- CreateIndex
CREATE INDEX "esg_trainings_pillar_idx" ON "esg_trainings"("pillar");

-- CreateIndex
CREATE INDEX "regulation_alerts_organizationId_idx" ON "regulation_alerts"("organizationId");

-- CreateIndex
CREATE INDEX "regulation_alerts_region_idx" ON "regulation_alerts"("region");

-- CreateIndex
CREATE INDEX "esg_reports_organizationId_idx" ON "esg_reports"("organizationId");

-- CreateIndex
CREATE INDEX "esg_reports_type_idx" ON "esg_reports"("type");

-- AddForeignKey
ALTER TABLE "esg_diagnostics" ADD CONSTRAINT "esg_diagnostics_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "esg_indicators" ADD CONSTRAINT "esg_indicators_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "indicator_measurements" ADD CONSTRAINT "indicator_measurements_indicatorId_fkey" FOREIGN KEY ("indicatorId") REFERENCES "esg_indicators"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "esg_actions" ADD CONSTRAINT "esg_actions_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "action_tasks" ADD CONSTRAINT "action_tasks_actionId_fkey" FOREIGN KEY ("actionId") REFERENCES "esg_actions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "esg_committees" ADD CONSTRAINT "esg_committees_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "committee_meetings" ADD CONSTRAINT "committee_meetings_committeeId_fkey" FOREIGN KEY ("committeeId") REFERENCES "esg_committees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "esg_trainings" ADD CONSTRAINT "esg_trainings_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "regulation_alerts" ADD CONSTRAINT "regulation_alerts_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "esg_reports" ADD CONSTRAINT "esg_reports_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
