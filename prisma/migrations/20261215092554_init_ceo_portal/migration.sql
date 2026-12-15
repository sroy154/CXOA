-- CreateEnum
CREATE TYPE "WorkStatus" AS ENUM ('DRAFT', 'PLANNED', 'ACTIVE', 'IN_PROGRESS', 'BLOCKED', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "PriorityLevel" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "Health" AS ENUM ('GREEN', 'AMBER', 'RED', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "ApprovalStatus" AS ENUM ('NOT_REQUIRED', 'PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "RecordSource" AS ENUM ('MANUAL', 'IMPORT', 'GRAPH', 'AI_SUGGESTED');

-- CreateTable
CREATE TABLE "PlanningCycle" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "companyName" TEXT,
    "startDate" DATE NOT NULL,
    "endDate" DATE NOT NULL,
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    "primaryCurrency" TEXT NOT NULL DEFAULT 'INR',
    "secondaryCurrency" TEXT,
    "weeklyReviewDay" INTEGER NOT NULL DEFAULT 5,
    "weeklyReviewTime" TEXT NOT NULL DEFAULT '17:00',
    "guidanceMode" TEXT NOT NULL DEFAULT 'STANDARD',
    "status" "WorkStatus" NOT NULL DEFAULT 'DRAFT',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlanningCycle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Goal" (
    "id" UUID NOT NULL,
    "cycleId" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "owner" TEXT,
    "baseline" DECIMAL(18,4),
    "target" DECIMAL(18,4),
    "actual" DECIMAL(18,4),
    "unit" TEXT,
    "dueDate" DATE,
    "status" "WorkStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Goal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Priority" (
    "id" UUID NOT NULL,
    "cycleId" UUID,
    "goalId" UUID,
    "title" TEXT NOT NULL,
    "outcome" TEXT,
    "owner" TEXT,
    "sponsor" TEXT,
    "level" "PriorityLevel" NOT NULL DEFAULT 'MEDIUM',
    "status" "WorkStatus" NOT NULL DEFAULT 'PLANNED',
    "startDate" DATE,
    "dueDate" DATE,
    "blocker" TEXT,
    "nextAction" TEXT,
    "evidence" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Priority_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Task" (
    "id" UUID NOT NULL,
    "cycleId" UUID,
    "projectId" UUID,
    "campaignId" UUID,
    "decisionId" UUID,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "taskType" TEXT NOT NULL DEFAULT 'ACTION',
    "sourceReference" TEXT,
    "weekNumber" INTEGER,
    "strategicPillar" TEXT,
    "owner" TEXT,
    "contributors" JSONB,
    "approver" TEXT,
    "approval" "ApprovalStatus" NOT NULL DEFAULT 'NOT_REQUIRED',
    "priority" "PriorityLevel" NOT NULL DEFAULT 'MEDIUM',
    "status" "WorkStatus" NOT NULL DEFAULT 'PLANNED',
    "startDate" DATE,
    "dueDate" DATE,
    "completedAt" TIMESTAMP(3),
    "definitionOfDone" TEXT,
    "deliverable" TEXT,
    "blocker" TEXT,
    "evidence" TEXT,
    "nextAction" TEXT,
    "checklistRequired" BOOLEAN NOT NULL DEFAULT false,
    "waiverReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Task_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Account" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "industry" TEXT,
    "geography" TEXT,
    "tier" TEXT,
    "relationshipStatus" TEXT,
    "owner" TEXT,
    "sponsor" TEXT,
    "currentServices" TEXT,
    "businessPriorities" TEXT,
    "expansionPotential" DECIMAL(18,2),
    "annualRevenue" DECIMAL(18,2),
    "nextReview" DATE,
    "fundingProfile" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Project" (
    "id" UUID NOT NULL,
    "accountId" UUID,
    "name" TEXT NOT NULL,
    "projectType" TEXT NOT NULL DEFAULT 'DELIVERY',
    "description" TEXT,
    "practice" TEXT,
    "contractType" TEXT,
    "contractValue" DECIMAL(18,2),
    "approvedBudget" DECIMAL(18,2),
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "plannedCost" DECIMAL(18,2),
    "plannedHours" DECIMAL(12,2),
    "owner" TEXT,
    "sponsor" TEXT,
    "startDate" DATE,
    "endDate" DATE,
    "status" "WorkStatus" NOT NULL DEFAULT 'PLANNED',
    "nextMilestone" TEXT,
    "recoveryPlan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Campaign" (
    "id" UUID NOT NULL,
    "goalId" UUID,
    "name" TEXT NOT NULL,
    "campaignType" TEXT,
    "objective" TEXT,
    "audience" TEXT,
    "geography" TEXT,
    "industry" TEXT,
    "valueProposition" TEXT,
    "hypothesis" TEXT,
    "channels" JSONB,
    "strategyDetails" JSONB,
    "owner" TEXT,
    "sponsor" TEXT,
    "salesOwner" TEXT,
    "startDate" DATE,
    "endDate" DATE,
    "approvedBudget" DECIMAL(18,2),
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "targetLeads" INTEGER,
    "targetMqls" INTEGER,
    "targetSqls" INTEGER,
    "targetMeetings" INTEGER,
    "targetPipeline" DECIMAL(18,2),
    "targetRevenue" DECIMAL(18,2),
    "responseSlaHours" INTEGER,
    "status" "WorkStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Campaign_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CampaignActivity" (
    "id" UUID NOT NULL,
    "campaignId" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "activityType" TEXT,
    "phaseNumber" INTEGER,
    "journeyStage" TEXT,
    "channel" TEXT,
    "team" TEXT,
    "owner" TEXT,
    "scheduledDate" DATE,
    "dueDate" DATE,
    "completedAt" TIMESTAMP(3),
    "status" "WorkStatus" NOT NULL DEFAULT 'PLANNED',
    "priority" "PriorityLevel" NOT NULL DEFAULT 'MEDIUM',
    "deliverable" TEXT,
    "resultMetric" TEXT,
    "resultValue" DECIMAL(18,4),
    "evidence" TEXT,
    "nextAction" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CampaignActivity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CampaignExpense" (
    "id" UUID NOT NULL,
    "campaignId" UUID NOT NULL,
    "date" DATE NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT,
    "amount" DECIMAL(18,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "reference" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CampaignExpense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lead" (
    "id" UUID NOT NULL,
    "accountId" UUID,
    "campaignId" UUID,
    "name" TEXT NOT NULL,
    "contactEmail" TEXT,
    "persona" TEXT,
    "segment" TEXT,
    "qualificationReason" TEXT,
    "qualificationEvidence" TEXT,
    "painSummary" TEXT,
    "engagementHistory" TEXT,
    "assignedSalesperson" TEXT,
    "handoffDate" TIMESTAMP(3),
    "acceptanceDue" TIMESTAMP(3),
    "handoffStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "salesResponse" TEXT,
    "rejectionReason" TEXT,
    "nextAction" TEXT,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "opportunityId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Lead_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Opportunity" (
    "id" UUID NOT NULL,
    "accountId" UUID NOT NULL,
    "campaignId" UUID,
    "title" TEXT NOT NULL,
    "practice" TEXT,
    "customerProblem" TEXT,
    "businessImpact" TEXT,
    "estimatedValue" DECIMAL(18,2),
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "probability" DECIMAL(5,2),
    "stage" TEXT NOT NULL DEFAULT 'QUALIFICATION',
    "forecastCategory" TEXT,
    "owner" TEXT,
    "economicBuyer" TEXT,
    "budgetStatus" TEXT,
    "expectedMargin" DECIMAL(5,2),
    "expectedCloseDate" DATE,
    "nextAction" TEXT,
    "dealRisks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Opportunity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FundingProgram" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "provider" TEXT,
    "programType" TEXT,
    "solutionArea" TEXT,
    "geography" TEXT,
    "eligibilityCriteria" JSONB,
    "requiredEvidence" TEXT,
    "officialGuideUrl" TEXT,
    "maximumAmount" DECIMAL(18,2),
    "typicalAmount" DECIMAL(18,2),
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "availabilityStatus" TEXT NOT NULL DEFAULT 'VALIDATION_REQUIRED',
    "reviewDate" DATE,
    "lastValidatedAt" TIMESTAMP(3),
    "owner" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FundingProgram_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FundingAssessment" (
    "id" UUID NOT NULL,
    "programId" UUID NOT NULL,
    "accountId" UUID,
    "opportunityId" UUID,
    "assessmentDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "eligibilityStatus" TEXT NOT NULL DEFAULT 'VALIDATION_REQUIRED',
    "estimatedFunding" DECIMAL(18,2),
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "fitRationale" TEXT,
    "conditions" TEXT,
    "recommendedAction" TEXT,
    "owner" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "approvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FundingAssessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Resource" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT,
    "practice" TEXT,
    "location" TEXT,
    "skills" JSONB,
    "hourlyCost" DECIMAL(18,2),
    "billingRate" DECIMAL(18,2),
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "monthlyCapacityHours" DECIMAL(12,2),
    "billableHours" DECIMAL(12,2),
    "presalesHours" DECIMAL(12,2),
    "internalHours" DECIMAL(12,2),
    "nextAvailableDate" DATE,
    "status" TEXT NOT NULL DEFAULT 'AVAILABLE',
    "manager" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Resource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FinancialRecord" (
    "id" UUID NOT NULL,
    "projectId" UUID,
    "campaignId" UUID,
    "recordType" TEXT NOT NULL,
    "category" TEXT,
    "amount" DECIMAL(18,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "transactionDate" DATE NOT NULL,
    "periodStart" DATE,
    "periodEnd" DATE,
    "description" TEXT,
    "source" "RecordSource" NOT NULL DEFAULT 'MANUAL',
    "sourceReference" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FinancialRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KPI" (
    "id" UUID NOT NULL,
    "cycleId" UUID,
    "name" TEXT NOT NULL,
    "category" TEXT,
    "department" TEXT,
    "owner" TEXT,
    "definition" TEXT,
    "formulaKey" TEXT,
    "calculationType" TEXT NOT NULL DEFAULT 'MANUAL',
    "source" TEXT,
    "target" DECIMAL(18,4),
    "actual" DECIMAL(18,4),
    "forecast" DECIMAL(18,4),
    "unit" TEXT,
    "currency" TEXT,
    "periodStart" DATE,
    "periodEnd" DATE,
    "cadence" TEXT,
    "health" "Health" NOT NULL DEFAULT 'UNKNOWN',
    "varianceExplanation" TEXT,
    "correctiveAction" TEXT,
    "lastCalculatedAt" TIMESTAMP(3),
    "nextReview" DATE,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "KPI_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BusinessDecision" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "context" TEXT,
    "options" JSONB,
    "recommendedOption" TEXT,
    "finalDecision" TEXT,
    "rationale" TEXT,
    "owner" TEXT,
    "requiredBy" DATE,
    "decidedAt" TIMESTAMP(3),
    "financialImpact" DECIMAL(18,2),
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BusinessDecision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Risk" (
    "id" UUID NOT NULL,
    "projectId" UUID,
    "campaignId" UUID,
    "title" TEXT NOT NULL,
    "category" TEXT,
    "statement" TEXT,
    "probability" TEXT,
    "severity" TEXT,
    "financialExposure" DECIMAL(18,2),
    "owner" TEXT,
    "trigger" TEXT,
    "mitigation" TEXT,
    "residualSeverity" TEXT,
    "escalationRequired" BOOLEAN NOT NULL DEFAULT false,
    "nextReview" DATE,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Risk_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WeeklyReview" (
    "id" UUID NOT NULL,
    "cycleId" UUID NOT NULL,
    "weekEnding" DATE NOT NULL,
    "health" "Health" NOT NULL DEFAULT 'UNKNOWN',
    "executiveSummary" TEXT,
    "wins" TEXT,
    "misses" TEXT,
    "salesUpdate" TEXT,
    "marketingUpdate" TEXT,
    "operationsUpdate" TEXT,
    "peopleUpdate" TEXT,
    "topRisks" TEXT,
    "decisionsRequired" TEXT,
    "nextWeekPriorities" TEXT,
    "owner" TEXT,
    "approval" "ApprovalStatus" NOT NULL DEFAULT 'PENDING',
    "approvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WeeklyReview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Conversation" (
    "id" UUID NOT NULL,
    "title" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Conversation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Message" (
    "id" UUID NOT NULL,
    "conversationId" UUID NOT NULL,
    "role" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "tokenCount" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Message_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Memory" (
    "id" UUID NOT NULL,
    "type" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "sourceReference" TEXT,
    "importance" INTEGER NOT NULL DEFAULT 1,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Memory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KnowledgeDocument" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "sourceType" TEXT NOT NULL,
    "sourceUrl" TEXT,
    "externalId" TEXT,
    "contentHash" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "indexedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "KnowledgeDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KnowledgeChunk" (
    "id" UUID NOT NULL,
    "documentId" UUID NOT NULL,
    "chunkIndex" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "tokenCount" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "KnowledgeChunk_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExternalItem" (
    "id" UUID NOT NULL,
    "provider" TEXT NOT NULL DEFAULT 'MICROSOFT_GRAPH',
    "accountId" TEXT NOT NULL,
    "itemType" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "title" TEXT,
    "payload" JSONB NOT NULL,
    "sourceModifiedAt" TIMESTAMP(3),
    "lastSyncedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "ExternalItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SyncState" (
    "id" UUID NOT NULL,
    "provider" TEXT NOT NULL DEFAULT 'MICROSOFT_GRAPH',
    "accountId" TEXT NOT NULL,
    "resourceType" TEXT NOT NULL,
    "cursor" TEXT,
    "lastSyncAt" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "error" TEXT,

    CONSTRAINT "SyncState_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ToolExecution" (
    "id" UUID NOT NULL,
    "conversationId" UUID,
    "toolName" TEXT NOT NULL,
    "input" JSONB,
    "output" JSONB,
    "status" TEXT NOT NULL,
    "approval" "ApprovalStatus" NOT NULL DEFAULT 'NOT_REQUIRED',
    "approvedAt" TIMESTAMP(3),
    "durationMs" INTEGER,
    "tokensUsed" INTEGER,
    "estimatedCost" DECIMAL(18,6),
    "externalId" TEXT,
    "error" TEXT,
    "executedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ToolExecution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" UUID NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "actorType" TEXT NOT NULL,
    "actorId" TEXT,
    "oldValue" JSONB,
    "newValue" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JournalEntry" (
    "id" UUID NOT NULL,
    "entryDate" DATE NOT NULL,
    "topic" TEXT NOT NULL,
    "situation" TEXT NOT NULL,
    "observation" TEXT NOT NULL,
    "decisionNotes" TEXT,
    "leadershipLesson" TEXT,
    "followUp" TEXT,
    "leadershipState" TEXT,
    "visibility" TEXT NOT NULL DEFAULT 'PRIVATE',
    "decisionId" UUID,
    "followUpTaskId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "JournalEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cadence" (
    "id" UUID NOT NULL,
    "cycleId" UUID,
    "name" TEXT NOT NULL,
    "frequency" TEXT NOT NULL,
    "dayOfWeek" INTEGER,
    "localTime" TEXT,
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    "owner" TEXT,
    "participants" JSONB,
    "purpose" TEXT,
    "requiredInputs" TEXT,
    "expectedOutput" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "nextDueAt" TIMESTAMP(3),
    "externalCalendarEventId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Cadence_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PlanningCycle_startDate_endDate_idx" ON "PlanningCycle"("startDate", "endDate");

-- CreateIndex
CREATE INDEX "Goal_cycleId_status_idx" ON "Goal"("cycleId", "status");

-- CreateIndex
CREATE INDEX "Priority_cycleId_level_idx" ON "Priority"("cycleId", "level");

-- CreateIndex
CREATE INDEX "Priority_goalId_idx" ON "Priority"("goalId");

-- CreateIndex
CREATE INDEX "Task_cycleId_weekNumber_idx" ON "Task"("cycleId", "weekNumber");

-- CreateIndex
CREATE INDEX "Task_status_dueDate_idx" ON "Task"("status", "dueDate");

-- CreateIndex
CREATE INDEX "Task_projectId_idx" ON "Task"("projectId");

-- CreateIndex
CREATE INDEX "Task_campaignId_idx" ON "Task"("campaignId");

-- CreateIndex
CREATE UNIQUE INDEX "Account_name_key" ON "Account"("name");

-- CreateIndex
CREATE INDEX "Project_accountId_idx" ON "Project"("accountId");

-- CreateIndex
CREATE INDEX "Project_status_endDate_idx" ON "Project"("status", "endDate");

-- CreateIndex
CREATE INDEX "Campaign_goalId_idx" ON "Campaign"("goalId");

-- CreateIndex
CREATE INDEX "Campaign_status_startDate_idx" ON "Campaign"("status", "startDate");

-- CreateIndex
CREATE INDEX "CampaignActivity_campaignId_status_idx" ON "CampaignActivity"("campaignId", "status");

-- CreateIndex
CREATE INDEX "CampaignExpense_campaignId_date_idx" ON "CampaignExpense"("campaignId", "date");

-- CreateIndex
CREATE INDEX "Lead_campaignId_handoffStatus_idx" ON "Lead"("campaignId", "handoffStatus");

-- CreateIndex
CREATE INDEX "Lead_accountId_idx" ON "Lead"("accountId");

-- CreateIndex
CREATE INDEX "Opportunity_accountId_stage_idx" ON "Opportunity"("accountId", "stage");

-- CreateIndex
CREATE INDEX "Opportunity_campaignId_idx" ON "Opportunity"("campaignId");

-- CreateIndex
CREATE INDEX "Opportunity_expectedCloseDate_idx" ON "Opportunity"("expectedCloseDate");

-- CreateIndex
CREATE INDEX "FundingAssessment_programId_accountId_idx" ON "FundingAssessment"("programId", "accountId");

-- CreateIndex
CREATE INDEX "Resource_status_nextAvailableDate_idx" ON "Resource"("status", "nextAvailableDate");

-- CreateIndex
CREATE INDEX "FinancialRecord_recordType_transactionDate_idx" ON "FinancialRecord"("recordType", "transactionDate");

-- CreateIndex
CREATE INDEX "FinancialRecord_projectId_idx" ON "FinancialRecord"("projectId");

-- CreateIndex
CREATE INDEX "FinancialRecord_campaignId_idx" ON "FinancialRecord"("campaignId");

-- CreateIndex
CREATE INDEX "KPI_cycleId_category_idx" ON "KPI"("cycleId", "category");

-- CreateIndex
CREATE INDEX "KPI_periodStart_periodEnd_idx" ON "KPI"("periodStart", "periodEnd");

-- CreateIndex
CREATE INDEX "BusinessDecision_status_requiredBy_idx" ON "BusinessDecision"("status", "requiredBy");

-- CreateIndex
CREATE INDEX "Risk_status_severity_idx" ON "Risk"("status", "severity");

-- CreateIndex
CREATE INDEX "Risk_projectId_idx" ON "Risk"("projectId");

-- CreateIndex
CREATE INDEX "Risk_campaignId_idx" ON "Risk"("campaignId");

-- CreateIndex
CREATE UNIQUE INDEX "WeeklyReview_cycleId_weekEnding_key" ON "WeeklyReview"("cycleId", "weekEnding");

-- CreateIndex
CREATE INDEX "Message_conversationId_createdAt_idx" ON "Message"("conversationId", "createdAt");

-- CreateIndex
CREATE INDEX "Memory_type_isActive_idx" ON "Memory"("type", "isActive");

-- CreateIndex
CREATE INDEX "KnowledgeDocument_sourceType_externalId_idx" ON "KnowledgeDocument"("sourceType", "externalId");

-- CreateIndex
CREATE UNIQUE INDEX "KnowledgeChunk_documentId_chunkIndex_key" ON "KnowledgeChunk"("documentId", "chunkIndex");

-- CreateIndex
CREATE INDEX "ExternalItem_accountId_itemType_lastSyncedAt_idx" ON "ExternalItem"("accountId", "itemType", "lastSyncedAt");

-- CreateIndex
CREATE UNIQUE INDEX "ExternalItem_provider_accountId_itemType_externalId_key" ON "ExternalItem"("provider", "accountId", "itemType", "externalId");

-- CreateIndex
CREATE UNIQUE INDEX "SyncState_provider_accountId_resourceType_key" ON "SyncState"("provider", "accountId", "resourceType");

-- CreateIndex
CREATE INDEX "ToolExecution_conversationId_executedAt_idx" ON "ToolExecution"("conversationId", "executedAt");

-- CreateIndex
CREATE INDEX "ToolExecution_toolName_status_idx" ON "ToolExecution"("toolName", "status");

-- CreateIndex
CREATE INDEX "AuditLog_entityType_entityId_createdAt_idx" ON "AuditLog"("entityType", "entityId", "createdAt");

-- CreateIndex
CREATE INDEX "JournalEntry_entryDate_idx" ON "JournalEntry"("entryDate");

-- CreateIndex
CREATE INDEX "JournalEntry_visibility_idx" ON "JournalEntry"("visibility");

-- CreateIndex
CREATE INDEX "Cadence_cycleId_status_idx" ON "Cadence"("cycleId", "status");

-- CreateIndex
CREATE INDEX "Cadence_nextDueAt_idx" ON "Cadence"("nextDueAt");

-- AddForeignKey
ALTER TABLE "Goal" ADD CONSTRAINT "Goal_cycleId_fkey" FOREIGN KEY ("cycleId") REFERENCES "PlanningCycle"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Priority" ADD CONSTRAINT "Priority_cycleId_fkey" FOREIGN KEY ("cycleId") REFERENCES "PlanningCycle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Priority" ADD CONSTRAINT "Priority_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "Goal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Task" ADD CONSTRAINT "Task_cycleId_fkey" FOREIGN KEY ("cycleId") REFERENCES "PlanningCycle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Task" ADD CONSTRAINT "Task_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Task" ADD CONSTRAINT "Task_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Task" ADD CONSTRAINT "Task_decisionId_fkey" FOREIGN KEY ("decisionId") REFERENCES "BusinessDecision"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Campaign" ADD CONSTRAINT "Campaign_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "Goal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CampaignActivity" ADD CONSTRAINT "CampaignActivity_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CampaignExpense" ADD CONSTRAINT "CampaignExpense_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lead" ADD CONSTRAINT "Lead_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lead" ADD CONSTRAINT "Lead_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lead" ADD CONSTRAINT "Lead_opportunityId_fkey" FOREIGN KEY ("opportunityId") REFERENCES "Opportunity"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Opportunity" ADD CONSTRAINT "Opportunity_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Opportunity" ADD CONSTRAINT "Opportunity_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FundingAssessment" ADD CONSTRAINT "FundingAssessment_programId_fkey" FOREIGN KEY ("programId") REFERENCES "FundingProgram"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FundingAssessment" ADD CONSTRAINT "FundingAssessment_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FundingAssessment" ADD CONSTRAINT "FundingAssessment_opportunityId_fkey" FOREIGN KEY ("opportunityId") REFERENCES "Opportunity"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FinancialRecord" ADD CONSTRAINT "FinancialRecord_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FinancialRecord" ADD CONSTRAINT "FinancialRecord_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KPI" ADD CONSTRAINT "KPI_cycleId_fkey" FOREIGN KEY ("cycleId") REFERENCES "PlanningCycle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Risk" ADD CONSTRAINT "Risk_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Risk" ADD CONSTRAINT "Risk_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeeklyReview" ADD CONSTRAINT "WeeklyReview_cycleId_fkey" FOREIGN KEY ("cycleId") REFERENCES "PlanningCycle"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KnowledgeChunk" ADD CONSTRAINT "KnowledgeChunk_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "KnowledgeDocument"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ToolExecution" ADD CONSTRAINT "ToolExecution_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JournalEntry" ADD CONSTRAINT "JournalEntry_decisionId_fkey" FOREIGN KEY ("decisionId") REFERENCES "BusinessDecision"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JournalEntry" ADD CONSTRAINT "JournalEntry_followUpTaskId_fkey" FOREIGN KEY ("followUpTaskId") REFERENCES "Task"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cadence" ADD CONSTRAINT "Cadence_cycleId_fkey" FOREIGN KEY ("cycleId") REFERENCES "PlanningCycle"("id") ON DELETE SET NULL ON UPDATE CASCADE;
