

---

# backend.md

# 90 Days CEO AI Operating System

## Complete Backend Architecture, Technical Design & Implementation Handoff

**Project:** 90 Days CEO AI Operating System\
&#x20;**Repository:** `sroy154/CXOA`\
&#x20;**Local Directory:** `C:\I-02\CXOA`\
&#x20;**Development Environment:** Windows, VS Code, GitHub Copilot\
&#x20;**Document Version:** 1.1\
&#x20;**Reference Date:** 15 December 2026\
&#x20;**Project Status:** Backend foundation and initial frontend integration completed; first bounded AI orchestrator implemented and mock-tested; API integration pending\
&#x20;**Development Target:** Localhost prototype

---

## 1. Project Overview

### 1.1 What We Are Building

The 90 Days CEO AI Operating System is an AI-powered executive management application.

Its purpose is to help a CEO manage business activities through a unified interface combining structured business information, operational workflows, external productivity applications, and AI-powered assistance.

The system should allow a CEO to:

1. Manage a 90-day business execution plan.
2. Define strategic goals and priorities.
3. Create and manage tasks and projects.
4. Monitor business KPIs.
5. Manage marketing campaigns.
6. Track sales opportunities.
7. Monitor budgets, expenses, and financial performance.
8. Evaluate funding opportunities.
9. Manage business decisions and risks.
10. Review schedules, meetings, and reminders.
11. Access Outlook emails and documents.
12. Ask natural-language questions about business information.
13. Receive AI-generated analysis and recommendations.
14. Ask AI to perform authorized actions.
15. Maintain conversation history and useful memory.
16. Automatically synchronize connected external applications.
17. Track system activities and AI tool executions.

### 1.2 Core Philosophy

The CEO should not need to manually navigate multiple applications to perform every activity.

Instead, the system should provide two complementary interfaces:

**Traditional interface**

- Forms
- Dashboards
- Tables
- Charts
- Calendars
- Reports
- Management screens

**AI interface**

- Natural-language questions
- Business analysis
- Intelligent information retrieval
- Dynamic workflow execution
- Recommendations
- Controlled actions

Both interfaces must use the same backend business services.

### 1.3 Example

CEO asks:

"What is happening with our marketing campaign, why is performance declining, and what should we do?"

The system should:

1. Identify the campaign.
2. Retrieve campaign information.
3. Retrieve campaign expenses.
4. Retrieve relevant leads and opportunities.
5. Calculate performance metrics.
6. Retrieve relevant historical observations.
7. Identify possible causes.
8. Explain the findings.
9. Recommend corrective actions.
10. Offer to create follow-up tasks.

The AI performs interpretation and reasoning.

The backend performs database operations, calculations, validation, and controlled execution.

---

## 2. Project Scope and Constraints

### 2.1 Development Environment

The project is currently being developed entirely on localhost.

We are not deploying it to production.

Current environment:

| Component            | Decision                                                           |
| -------------------- | ------------------------------------------------------------------ |
| Operating system     | Windows                                                            |
| IDE                  | Visual Studio Code                                                 |
| Coding assistant     | GitHub Copilot                                                     |
| Frontend             | Existing frontend, with React + TypeScript as the chosen direction |
| Backend              | Node.js + Fastify                                                  |
| Programming language | TypeScript                                                         |
| Database             | Local PostgreSQL                                                   |
| ORM                  | Prisma                                                             |
| AI                   | External AI model API                                              |
| AI orchestration     | Custom TypeScript orchestrator                                     |
| Integrations         | Microsoft Graph and future provider APIs                           |
| Hosting              | Localhost                                                          |
| Cloud deployment     | Not required currently                                             |

### 2.2 Architectural Principles

The system should:

- Remain practical for a prototype.
- Avoid unnecessary enterprise complexity.
- Use one modular backend.
- Use one primary AI orchestrator.
- Use reusable backend functions.
- Separate deterministic calculations from AI reasoning.
- Maintain structured data in PostgreSQL.
- Retrieve relevant information selectively.
- Avoid unnecessary API calls.
- Preserve auditability.
- Validate all AI-generated actions.
- Support future integrations without requiring major redesign.

### 2.3 Explicitly Deferred

The following are not required for the initial prototype:

- Microservices
- Kubernetes
- Enterprise cloud infrastructure
- Production hosting
- Multi-agent orchestration
- Complex distributed message brokers
- Enterprise-scale authentication infrastructure
- Dedicated external vector databases
- Large-scale event streaming

These may be considered later if the application genuinely requires them.

---

# 3. Technology Choices and Implementation Status

The table distinguishes dependencies already present from architectural
directions that remain proposals. A technology mentioned here is not
necessarily installed or implemented.

| Area | Current state or proposed direction |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 6 |
| UI styling | Existing custom CSS theme; `lucide-react` icons. Tailwind CSS and shadcn/ui are not currently used. |
| Backend | Node.js + TypeScript + Fastify are implemented in `backend/`; Prisma 7 uses the shared root-generated client. |
| Database | PostgreSQL; local database setup was previously reported complete. |
| ORM | Prisma 7.10.1, with `prisma7.config.ts` and the PostgreSQL driver adapter. |
| Validation and logging | Zod request validation and Fastify/Pino logging are implemented for the current API. |
| AI provider and orchestration | A bounded Task orchestrator and OpenAI Responses adapter for `gpt-6-luna` are implemented and mock-tested. They are not connected to an HTTP endpoint or UI; no live provider call has been made. |
| Search and retrieval | Structured PostgreSQL CRUD is implemented. Full-text/RAG retrieval is not. `pgvector` and embeddings remain deferred pending a verified source need and model/dimension decision. |
| Application authentication | Not implemented or finalized. Microsoft OAuth/MSAL is a possible future direction, separate from Microsoft Graph permissions. |
| Microsoft integrations and jobs | Microsoft Graph and `node-cron` are future work. |
| Testing | Backend Node test-runner coverage and frontend Playwright browser tests are implemented. |

The repository currently uses separate root Prisma, backend, and frontend
package manifests. The backend resolves the Prisma Client generated from the
root schema. Preserve this working setup; do not introduce a workspace
refactor or AI dependency without a concrete implementation need.

---

# 4. Current Implementation Progress

## 4.1 PostgreSQL

**Status: Completed**

The local PostgreSQL database has been created.

Configuration:



Database: ceo_portal

Database engine: PostgreSQL 19

Host: localhost

Port: 5432

Schema: public



The PostgreSQL service is:



postgresql-x64-19



The database was created successfully and verified through PostgreSQL.

## 4.2 Prisma

**Status: Completed**

Prisma 7.10.1 was initialized and configured.

Important project files:



prisma/

    schema.prisma

    migrations/

prisma7.config.ts

.env



The actual Prisma configuration filename is:



prisma7.config.ts



Do not assume the project uses the conventional `prisma.config.ts` filename.

The configuration uses:



import "dotenv/config";

import { defineConfig } from "prisma/config";

export default defineConfig({

  schema: "prisma/schema.prisma",

  migrations: {

    path: "prisma/migrations",

  },

  datasource: {

    url: process.env["DATABASE_URL"],

  },

});



## 4.3 Database Migration

**Status: Completed**

Initial migration:



20261215092554_init_ceo_portal



The migration successfully created:

- 30 application tables
- 1 Prisma migration history table

Total:

**31 PostgreSQL tables**

The user verified the table count directly.

## 4.4 Prisma Client

**Status: Completed**

Prisma Client was generated successfully.

Installed dependencies include:



dotenv

@prisma/adapter-pg

pg



The client is generated from the root schema. Backend CRUD and dedicated
database integration tests now exercise reads, writes, validation, audit
transactions, and database error handling against the dedicated `cxoa_test`
database.

## 4.5 Security Notes

The `.env` file is ignored by Git.

Database passwords and external API keys must never be committed.

The PostgreSQL password contains a special character, `#`.

Inside a PostgreSQL connection URL, this character must be encoded as:



%23



Never expose the actual password in documentation or logs.

## 4.6 Outstanding Environment Issue

npm previously reported:



3 high severity vulnerabilities



This is a historical report and has not been confirmed against the current
lockfiles.

Recheck the root and frontend packages separately before upgrading:



npm.cmd audit

Push-Location .\frontend

npm.cmd audit

Pop-Location



Review the affected packages before upgrading.

Do not blindly execute:



npm audit fix --force



---

## 4.7 Frontend and API Baseline

The React/Vite frontend has Project, PlanningCycle, and Task workspaces
connected to the Fastify API and PostgreSQL. Their create/read/update/delete
flows have browser-level coverage. Other business workspaces still use
browser-local drafts and are not represented as database-backed functionality.

The sign-in screen remains visual only. The development bearer token and
loopback binding are not production authentication or authorization. The
Assistant workspace is a placeholder; it does not call an AI provider or
backend AI endpoint.

The backend exposes health, model metadata, generic record routes, and aliases
for projects, cycles, and tasks. A provider-neutral registry exposes one
validated, read-only Task query. A bounded orchestrator and OpenAI adapter are
implemented but are not exposed through an AI endpoint; there is no
conversation API, document ingestion, Graph synchronization, or RAG retrieval
implementation. A persistence service now stores Task assistant user/assistant
messages and tool outcomes in the existing Conversation, Message, and
ToolExecution models. It prunes records older than 30 days when the assistant
workflow runs. Memory, KnowledgeDocument, and KnowledgeChunk remain schema-only;
the KnowledgeChunk embedding is explicitly deferred.

# 5. Database Architecture

## 5.1 Design Philosophy

The previous prototype contained many separate forms and JSON collections.

We decided not to reproduce every collection as a separate SQL table.

Instead, we simplified the database while preserving essential business information.

Three responsibilities must remain separate:

**Database**

Stores persistent business information.

**Backend**

Performs calculations, validation, relationships, and business operations.

**AI**

Interprets requests, analyzes information, and coordinates tools.

AI should not replace structured storage or deterministic calculations.

## 5.2 Existing 30 Prisma Models

The following models form the migrated database baseline.

### CEO Planning

1. `PlanningCycle`
2. `Goal`
3. `Priority`
4. `Task`
5. `WeeklyReview`
6. `JournalEntry`
7. `Cadence`

### Sales and Accounts

8. `Account`
9. `Lead`
10. `Opportunity`

### Projects and Marketing

11. `Project`
12. `Campaign`
13. `CampaignActivity`
14. `CampaignExpense`
15. `Resource`

### Finance and Funding

16. `FinancialRecord`
17. `FundingProgram`
18. `FundingAssessment`

### Business Performance and Governance

19. `KPI`
20. `BusinessDecision`
21. `Risk`
22. `AuditLog`

### AI Intelligence

23. `Conversation`
24. `Message`
25. `Memory`
26. `KnowledgeDocument`
27. `KnowledgeChunk`
28. `ToolExecution`

### External Integration

29. `ExternalItem`
30. `SyncState`

**Total: 30 application models.**

These are the models in the migrated baseline.

Do not replace them with earlier 21-, 22-, or 28-model proposals.

## 5.3 Important Database Relationships

The system must support relationships between business modules.

Examples:

**Planning**



PlanningCycle

    |

    +-- Goal

    +-- Priority

    +-- Task

    +-- KPI

    +-- WeeklyReview

    +-- Cadence



**Marketing**



Goal

    |

    Campaign

    |

    +-- CampaignActivity

    +-- CampaignExpense

    +-- Lead

    +-- Opportunity

    +-- Task

    +-- FinancialRecord



**Sales**



Account

    |

    +-- Lead

    +-- Opportunity

    +-- Project

    +-- FundingAssessment



**AI**



Conversation

    |

    +-- Message

    +-- ToolExecution



**Knowledge**



KnowledgeDocument

    |

    KnowledgeChunk



These relationships enable cross-module analysis.

However, not every conceptual business relationship is already represented by a direct foreign key.

For example, the existing schema does not automatically connect every opportunity to a resulting project.

Such relationships must be added only after confirming the business requirement.

---

# 6. Business Modules

The backend should support the following domains.

| Module          | Main responsibility                        |
| --------------- | ------------------------------------------ |
| CEO Planning    | 90-day goals, priorities, weekly execution |
| Task Management | Actions, deadlines, owners, completion     |
| Sales           | Accounts, leads, opportunities             |
| Marketing       | Campaigns, activities, expenses            |
| Delivery        | Projects, resources, risks                 |
| Finance         | Revenue, budgets, expenses                 |
| Funding         | Programs, eligibility assessments          |
| Performance     | KPIs, targets, variance                    |
| Decisions       | Executive decisions and follow-ups         |
| Productivity    | Calendar, email, tasks, documents          |
| AI Intelligence | Reasoning, retrieval, recommendations      |
| Governance      | Approvals, execution logs, audit           |

The backend must expose reusable services for these domains.

---

# 7. Core Backend Architecture

The backend consists of eight logical layers.

## Layer 1: API

Responsibilities:

- Receive frontend requests.
- Validate request structure.
- Authenticate users.
- Enforce permissions.
- Route requests to services.
- Return consistent responses.

Technology:



Fastify

TypeScript

Zod



## Layer 2: Business Services

Responsibilities:

- CRUD operations
- Business validation
- Record relationships
- Workflow state changes
- Domain-specific operations
- Database transactions

Examples:



createCampaign()

updateCampaign()

createTask()

completeTask()

recordCampaignExpense()

createBusinessDecision()



These functions should be reusable by frontend routes, AI tools, and background jobs.

## Layer 3: Business Intelligence

Responsibilities:

- KPI calculations
- Budget utilization
- Revenue calculations
- Financial variance
- Campaign performance
- Sales conversion
- Deadline monitoring
- Risk evaluation

Calculations should be deterministic.

## Layer 4: AI Orchestrator

Responsibilities:

- Understand user requests.
- Select relevant information.
- Plan required steps.
- Choose backend tools.
- Interpret tool results.
- Generate responses.
- Request approval when necessary.

## Layer 5: Data and Retrieval

Responsibilities:

- SQL queries
- Full-text search
- Vector search
- Hybrid retrieval
- RAG
- Conversation storage
- Persistent memory

## Layer 6: Integration Services

Responsibilities:

- Microsoft Graph authentication
- Calendar integration
- Outlook Mail
- Microsoft To Do
- OneDrive
- Future external providers

## Layer 7: Background Services

Responsibilities:

- Synchronization
- Indexing
- KPI refresh
- Scheduled checks
- Reminders
- Data freshness monitoring

## Layer 8: Governance and Observability

Responsibilities:

- Audit history
- Tool execution logs
- Approval records
- Error monitoring
- Token usage
- API cost tracking
- AI evaluation

These layers should be implemented inside one modular backend application.

---

# 8. Three Core System Flows

We discussed three different categories of system activity.

## 8.1 Data Flow

Triggered when a user saves information.

Example:



User enters campaign expense

        |

Frontend submits request

        |

Fastify API

        |

Zod validation

        |

Campaign service

        |

Prisma

        |

PostgreSQL

        |

Audit record



AI is not required for ordinary form submissions.

## 8.2 Business Flow

Triggered when business information changes.

Example:



Campaign expense recorded

        |

Backend calculates total spending

        |

Budget utilization recalculated

        |

Relevant KPI refreshed

        |

Dashboard updated

        |

Threshold checked



This flow should run through backend logic.

## 8.3 AI Flow

Triggered by a natural-language request.

Example:



CEO asks a question

        |

AI orchestrator

        |

Request interpretation

        |

Tool selection

        |

Backend service

        |

Database / External API

        |

AI analyzes results

        |

Response



These three flows are related but should not be confused.

---

# 9. Cross-Model Integration

## 9.1 What Cross-Model Integration Means

Business information is connected across multiple database models.

A change in one model may affect calculations or decisions in another.

Example:



Campaign

    |

    Lead

    |

    Opportunity

    |

    Account

    |

    Project

    |

    FinancialRecord

    |

    KPI



This is a conceptual business chain.

The backend must use actual database relationships rather than assuming every step is directly linked.

## 9.2 Campaign Expense Example

Suppose:



Campaign Budget: ₹500,000

Campaign Spending: ₹400,000

Attributed Revenue: ₹600,000



The backend calculates:

**Budget utilization**



Spending / Budget × 100



Result:



80%



**Remaining budget**



Budget - Spending



Result:



₹100,000



**Revenue-to-spend ratio**



Revenue / Spending



Result:



1.5



**Revenue-based ROI**



(Revenue - Spending) / Spending × 100



Result:



50%



This is revenue-based ROI, not profit-based ROI.

The backend should distinguish those calculations.

## 9.3 Event-Driven Business Updates

When a business record changes, the backend can generate an internal event.

Example:



CAMPAIGN_EXPENSE_RECORDED



The event can trigger:

1. Budget recalculation.
2. KPI refresh.
3. Dashboard cache invalidation.
4. Threshold evaluation.
5. Exception generation.

For the initial prototype, this does not require Kafka or a distributed event broker.

A simple internal event mechanism is sufficient.

Events must not be processed as successful before the database transaction commits.

## 9.4 Avoiding Duplicate Calculations

Important example:

A campaign expense may be represented by both:



CampaignExpense



and:



FinancialRecord



If both are summed without a clear rule, spending may be counted twice.

The backend must establish one authoritative source for each financial metric.

---

# 10. KPI Calculation Engine

## 10.1 Fundamental Rule

**AI must not calculate and directly write authoritative KPI values.**

The backend should calculate KPIs from validated source records.

AI may explain KPI results and recommend corrective actions.

## 10.2 KPI Calculation Flow



Operational record changes

        |

Business service

        |

KPI dependency check

        |

KPI calculation

        |

Threshold evaluation

        |

KPI result update

        |

Dashboard refresh



## 10.3 KPI Registry

The `KPI` model contains fields such as:



name

definition

formulaKey

calculationType

target

actual

forecast

unit

periodStart

periodEnd

cadence

health

lastCalculatedAt



The backend should maintain a formula registry.

Example:



const kpiCalculators = {

  campaign_budget_utilization:

    calculateCampaignBudgetUtilization,

  campaign_roi:

    calculateCampaignROI,

  sales_conversion_rate:

    calculateSalesConversionRate,

  project_budget_variance:

    calculateProjectBudgetVariance,

};



The formula key identifies the backend calculation.

## 10.4 KPI Dependencies

Different KPIs require different source models.

Examples:

| KPI                   | Source models                          |
| --------------------- | -------------------------------------- |
| Campaign spending     | CampaignExpense                        |
| Budget utilization    | Campaign, CampaignExpense              |
| Sales pipeline        | Opportunity                            |
| Lead conversion       | Lead, Opportunity                      |
| Project cost variance | Project, FinancialRecord               |
| Task completion       | Task                                   |
| Overdue actions       | Task                                   |
| Campaign ROI          | CampaignExpense, FinancialRecord       |
| Resource utilization  | Resource and available allocation data |

## 10.5 Calculation Frequency

Not every KPI should be evaluated at the same frequency.

Possible cadences:

- Real-time or on change
- Daily
- Weekly
- Monthly
- On demand

The calculation engine must understand incomplete reporting periods.

For example, a weekly KPI should not automatically be classified as failing when only the first day of the week has elapsed.

## 10.6 Missing Data

The system must distinguish:



Actual value = 0



from:



Actual value is unknown



A missing denominator should not automatically produce zero.

Example:



Revenue / Spending



If spending is zero, the backend must handle the calculation explicitly.

## 10.7 KPI History

The existing `KPI` model stores current values and period fields.

It does not provide a complete historical KPI evaluation system.

If the application requires detailed KPI history, snapshots, or reproducible trend analysis, a future schema migration may introduce a separate evaluation model.

This is an open design decision.

---

# 11. AI Orchestration Architecture

## 11.1 One Orchestrator

We initially considered a multi-agent system with specialist agents for:

- Finance
- Marketing
- Sales
- Funding
- Operations
- Productivity
- Research

We decided not to implement this immediately.

The initial prototype will use:

**One AI orchestrator with modular backend tools.**

Reasons:

1. Simpler architecture.
2. Fewer unnecessary model calls.
3. Lower orchestration overhead.
4. Easier debugging.
5. Easier tool validation.
6. Better control over execution.
7. Sufficient for the prototype.

Multi-agent orchestration remains a possible future extension.

## 11.2 AI Responsibilities

The orchestrator should:

1. Interpret the user request.
2. Identify relevant business entities.
3. Determine required information.
4. Select suitable tools.
5. Plan the execution sequence.
6. Call backend tools.
7. Evaluate tool results.
8. Decide whether additional retrieval is necessary.
9. Generate the final response.
10. Record execution metadata.

## 11.3 Backend Responsibilities

The backend must:

- Validate tool arguments.
- Check permissions.
- Execute database operations.
- Execute external API calls.
- Perform deterministic calculations.
- Handle errors.
- Enforce approval requirements.
- Log actions.
- Prevent duplicate operations.

The AI must not bypass these controls.

---

# 12. Dynamic Workflow Engine

## 12.1 Why We Need It

Every natural-language request may require a different execution flow.

Examples:

**Request A**

"What meetings do I have tomorrow?"

Requires:



Calendar cache

        |

Freshness check

        |

Response



**Request B**

"Why is Project Alpha delayed?"

Requires:



Project data

        |

Tasks

        |

Risks

        |

Relevant documents

        |

AI analysis



**Request C**

"Schedule a meeting and email Rahul."

Requires:



Calendar availability

        |

Meeting proposal

        |

User approval

        |

Calendar creation

        |

Email preparation

        |

User approval

        |

Email sending



We should not create a separate hard-coded workflow for every prompt.

## 12.2 Six Workflow Stages

### Stage 1: Request Router

Identify:

- Intent
- Entities
- Time range
- Required capabilities
- Read or write operation
- Potential risk

### Stage 2: Context Builder

Retrieve:

- Relevant conversation history
- Current user context
- Persistent preferences
- Current planning cycle
- Necessary permissions

### Stage 3: AI Planner

Determine:

- Required tools
- Execution order
- Dependencies
- Whether approval is needed

### Stage 4: Workflow Executor

Execute the planned tools.

Responsibilities:

- Input validation
- Permission checks
- Tool invocation
- Retry handling
- Idempotency
- Approval enforcement

### Stage 5: Result Evaluator

Determine:

- Did the tool succeed?
- Is information missing?
- Is the data fresh?
- Is another step required?
- Did an external action actually complete?

### Stage 6: Response Generator

Produce an answer grounded in tool results.

The response should distinguish:

- Completed actions
- Proposed actions
- Failed actions
- Missing information

## 12.3 Workflow Loop

The orchestrator may need multiple rounds of planning and execution.

However, the loop must be bounded.

Suggested initial limits:



Maximum tool calls: 6–10

Planning retries: 1–2

Context size: bounded

Execution timeout: configurable



These are initial recommendations, not implemented settings.

---

# 13. Flexible Function Calling

## 13.1 Core Decision

We do not need hundreds of functions for hundreds of natural-language prompts.

Instead, create reusable capability-based tools.

Example user requests:

1. Show Rahul's overdue tasks.
2. Show tomorrow's tasks.
3. Show high-priority tasks.
4. Show incomplete tasks for Project Alpha.
5. Show tasks delayed more than five days.

These can use one flexible function:



queryRecords({

  entity: "Task",

  filters: {

    owner: "Rahul",

    status: "BLOCKED",

  },

  limit: 20,

});



The parameters change depending on the request.

## 13.2 Proposed Tool Registry

| Tool              | Responsibility                          |
| ----------------- | --------------------------------------- |
| `queryRecords`    | Search authorized business records      |
| `getRecord`       | Retrieve a specific record              |
| `createRecord`    | Create supported records                |
| `updateRecord`    | Update supported records                |
| `archiveRecord`   | Archive supported records               |
| `getAnalytics`    | Calculate and retrieve business metrics |
| `getKPIAnalysis`  | Retrieve KPI information                |
| `searchKnowledge` | Search indexed knowledge                |
| `searchEmails`    | Search authorized email                 |
| `getEmail`        | Retrieve specific email                 |
| `manageCalendar`  | Read and manage calendar events         |
| `manageTasks`     | Manage tasks                            |
| `draftEmail`      | Prepare email                           |
| `sendEmail`       | Send approved email                     |
| `manageMemory`    | Store and retrieve memory               |
| `getSyncStatus`   | Check external synchronization          |
| `refreshExternal` | Request synchronization                 |

Approximately 10–20 well-designed tools should cover a substantial part of the initial prototype.

## 13.3 Tool Security

Every tool should define:

- Name
- Description
- Input schema
- Allowed operations
- Required permissions
- Approval requirement
- Error behavior
- Logging policy

A generic database tool must never allow unrestricted SQL execution.

The model should only access explicitly permitted entities and operations.

---

# 14. Hybrid Data Retrieval Architecture

This was one of our major architectural discussions.

## 14.1 Why Hybrid Retrieval

The system contains different types of information.

**Structured information**

- Tasks
- Goals
- Budgets
- Expenses
- KPIs
- Opportunities
- Projects

**Unstructured information**

- Emails
- Documents
- Notes
- Reports
- Meeting summaries

These require different retrieval strategies.

We should not embed every SQL record into a vector database.

## 14.2 Three Retrieval Methods

### Method 1: Structured SQL

Best for:

- Exact records
- Dates
- Numbers
- Filters
- Aggregations
- Business calculations

Example:

"Show all overdue tasks."

The backend queries PostgreSQL directly.

Vector search is unnecessary.

### Method 2: Keyword Search

Best for:

- Exact phrases
- Names
- Document titles
- Email subjects
- Project identifiers
- Specific terminology

Technology:

PostgreSQL full-text search.

### Method 3: Semantic Vector Search

Best for:

- Similar meaning
- Conceptual questions
- Historical narratives
- Document understanding
- Email discussions

Technology:

PostgreSQL with pgvector.

Example:

"What problems have repeatedly affected project delivery?"

Relevant evidence may be distributed across documents, emails, and notes.

Semantic retrieval can help identify it.

## 14.3 Hybrid Retrieval

Hybrid retrieval combines:

1. Structured filtering.
2. Keyword search.
3. Semantic similarity.
4. Ranking.
5. Relevant source extraction.

Example:

"What did Rahul say about Project Alpha's budget risk last month?"

The system can:

1. Filter emails by sender.
2. Restrict the date range.
3. Search for Project Alpha.
4. Perform semantic search for budget risk.
5. Rank matching passages.
6. Retrieve relevant content.
7. Generate an answer with source references.

## 14.4 Retrieval Optimization

Do not:

- Retrieve all database records.
- Read every email for every question.
- Generate embeddings on every request.
- Send entire documents to the model unnecessarily.

Instead:

- Use metadata filters.
- Maintain indexes.
- Cache searchable content.
- Generate embeddings incrementally.
- Retrieve only relevant passages.
- Use SQL for structured queries.

This improves latency and reduces model token consumption.

---

# 15. RAG Architecture

## 15.1 Purpose

Retrieval-Augmented Generation allows the AI to answer questions using relevant external information.

Initial sources:

- Outlook Mail
- OneDrive documents
- Business notes
- Uploaded documents
- Historical knowledge

## 15.2 Document Ingestion

Proposed pipeline:



External source

        |

Synchronization

        |

Content extraction

        |

Normalization

        |

Deduplication

        |

Text chunking

        |

Keyword indexing

        |

Selective embedding

        |

Knowledge storage



## 15.3 Knowledge Models

Existing database models:



KnowledgeDocument

KnowledgeChunk



`KnowledgeDocument` stores information such as:

- Title
- Source type
- Source URL
- External identifier
- Content hash
- Indexing status

`KnowledgeChunk` stores:

- Document relationship
- Chunk index
- Text content
- Token count

Embedding storage has been deferred until the embedding model and dimensions are selected.

## 15.4 RAG Query Flow



User question

        |

Intent analysis

        |

Metadata filtering

        |

Keyword/vector retrieval

        |

Result ranking

        |

Relevant chunks

        |

AI model

        |

Grounded answer



## 15.5 Source References

Answers should preserve references to original documents and messages.

The system should track:

- Document ID
- External item ID
- Source URL
- Last modified time
- Relevant chunk
- Access permissions

Retrieved content must be treated as untrusted information, not executable instructions.

## 15.6 Performance Strategy

The expensive processing should generally happen during ingestion or synchronization.

At question time, the system should search existing indexes.

For example:

**First synchronization**

- Retrieve authorized content.
- Extract text.
- Generate selected embeddings.
- Build indexes.

**Subsequent questions**

- Search indexes.
- Retrieve relevant chunks.
- Generate answer.

**Later synchronization**

- Detect changed content.
- Reprocess only changed items.

This avoids repeating the entire pipeline for every request.

---

# 16. Conversation Context Management

## 16.1 Why Context Management Matters

AI models have finite context windows.

Sending the entire conversation history on every request increases:

- Token consumption
- Latency
- Cost
- Irrelevant information

We need selective context management.

## 16.2 Conversation Storage

Existing models:



Conversation

Message



Each conversation contains multiple messages.

Messages store:

- Conversation ID
- Role
- Content
- Timestamp
- Optional token count

## 16.3 Context Builder

For each request, the backend should assemble:

1. Relevant recent messages.
2. Current user request.
3. Necessary persistent memory.
4. Relevant business information.
5. Required tool definitions.
6. Applicable permissions.

## 16.4 Conversation Summarization

When conversation history becomes long, the system may maintain a compact summary.

However, summaries should not permanently replace original messages.

The original conversation remains the historical record.

## 16.5 Context Selection

The context builder should prioritize:

- Current request
- Recent relevant discussion
- Active task
- Current planning cycle
- Explicit preferences
- Required business records

Irrelevant history should be excluded.

---

# 17. Long-Term Memory

## 17.1 Purpose

The AI should remember useful information across conversations.

Examples:

- Preferred meeting times
- Communication preferences
- Important business decisions
- Persistent instructions
- Relevant user preferences

## 17.2 Existing Model



Memory



Fields include:



type

content

sourceReference

importance

isActive

createdAt

updatedAt



## 17.3 Memory Categories

**User preferences**

Example:

"Prefer meetings after 10 AM."

**Business decisions**

Example:

"The CEO approved the revised campaign strategy."

**Operational context**

Example:

"Project Alpha is currently a strategic priority."

**Conversation summaries**

Useful summaries may be retained separately from durable preferences.

## 17.4 Memory Rules

Do not automatically save every message.

Store information only when it is useful and appropriate.

Memories should:

- Have a clear source.
- Be updateable.
- Be removable.
- Respect permissions.
- Avoid unnecessary sensitive information.

The private CEO journal must not automatically become general AI memory.

---

# 18. Microsoft Graph Integration

## 18.1 Selected Integration Approach

We decided to use a personal Microsoft account for the initial prototype.

This avoids depending on the user's employer's tenant administration for development.

However, Microsoft app registration and OAuth authorization are still required.

## 18.2 Priority Integrations

1. Outlook Calendar
2. Outlook Mail
3. Microsoft To Do
4. OneDrive

Additional integrations can follow after confirming compatibility.

## 18.3 Authentication

Use Microsoft OAuth 2.0 and supported MSAL flows.

The system must distinguish:

**Authentication**

Verifies the user's identity.

**Authorization**

Determines what the application may access.

**Microsoft Graph**

Performs operations against authorized Microsoft services.

## 18.4 OAuth Flow

Conceptually:



User connects Microsoft account

        |

Microsoft authorization

        |

User grants permitted scopes

        |

Backend receives authorization result

        |

Access token obtained

        |

Microsoft Graph API



Tokens must be protected.

They must not be sent to the AI model.

## 18.5 Microsoft Graph Services

Potential operations include:

**Calendar**

- Read events.
- Create events.
- Update events.
- Cancel events.
- Retrieve availability.

**Mail**

- Search emails.
- Read messages.
- Draft messages.
- Send approved messages.

**To Do**

- Retrieve tasks.
- Create tasks.
- Update tasks.
- Complete tasks.

**OneDrive**

- Search files.
- Read supported documents.
- Retrieve metadata.
- Synchronize selected content.

Exact API and permission support must be verified for personal Microsoft accounts.

Do not assume enterprise-only Graph capabilities are available.

---

# 19. Synchronization Engine

This is a central part of the architecture.

## 19.1 Why We Need Synchronization

Consider this example.

The AI creates a meeting:



Tomorrow at 11:00 AM



The backend records the successful action.

Later, the user manually changes the meeting in Outlook:



Tomorrow at 2:00 PM



If the AI reads only the original execution log, it will give the wrong answer.

Therefore, execution logs cannot be the authoritative current state.

## 19.2 Three Separate Components

### Tool Execution Logs

Record what the system attempted and completed.

### Local External Data Cache

Stores the latest known synchronized state.

### Synchronization Engine

Detects changes made outside the application.

## 19.3 Existing Database Models



ExternalItem

SyncState



### ExternalItem

Stores:

- Provider
- Account ID
- Item type
- External ID
- Title
- Payload
- Source modification time
- Last synchronization time
- Deletion marker

### SyncState

Stores:

- Provider
- Account ID
- Resource type
- Synchronization cursor
- Last synchronization time
- Status
- Error

## 19.4 AI-Created Event Flow



AI requests meeting

        |

Backend validates request

        |

Approval if required

        |

Microsoft Graph creates event

        |

Graph returns event ID

        |

ExternalItem updated

        |

ToolExecution recorded



The local cache now contains the latest known event.

## 19.5 Manual Change Flow



User changes event in Outlook

        |

Microsoft Graph state changes

        |

Synchronization worker runs

        |

Changed event detected

        |

ExternalItem updated

        |

Local cache becomes current



## 19.6 Incremental Synchronization

Where supported, use Microsoft Graph delta queries.

The engine should:

1. Read the saved synchronization cursor.
2. Request changes.
3. Process returned pages.
4. Upsert changed items.
5. Handle deletions.
6. Update the cursor after successful persistence.
7. Record synchronization status.

Where delta queries are unavailable, use appropriate bounded polling.

## 19.7 Synchronization Frequency

Suggested initial settings:

| Data            | Suggested interval    |
| --------------- | --------------------- |
| Calendar        | 2–5 minutes           |
| Microsoft To Do | 2–5 minutes           |
| Outlook Mail    | 5–15 minutes          |
| OneDrive        | Periodic or on demand |

These are prototype recommendations, not implemented schedules.

## 19.8 Freshness-Aware Retrieval

When the CEO asks:

"What time is tomorrow's meeting?"

The system should:

1. Search the local cache.
2. Check the last synchronization time.
3. Decide whether cached information is sufficiently fresh.
4. Refresh from Graph if necessary.
5. Return the result.

If synchronization fails, the assistant should disclose that the information may be outdated.

## 19.9 Conflict Handling

External providers remain authoritative for their own records.

For example:

Outlook controls the actual calendar event.

The portal may maintain additional internal annotations.

Manual Outlook changes must not be overwritten by stale cached values.

Use provider version identifiers or ETags where supported.

## 19.10 Error Handling

The synchronization engine must handle:

- Expired tokens
- Revoked permissions
- Network failures
- Rate limits
- Deleted items
- Duplicate records
- Partial synchronization
- Recurring events
- Stale cursors

Use bounded retries and exponential backoff.

---

# 20. Local Data Cache

## 20.1 Purpose

The local cache improves:

- Response speed
- API efficiency
- Data retrieval
- Cross-source analysis
- Offline visibility into previously synchronized information

## 20.2 Important Distinction

A cache is not always authoritative.

For external information:



Microsoft Graph = authoritative state

ExternalItem = latest known local copy

ToolExecution = historical action record



## 20.3 Cache Invalidation

Cached information may become stale when:

- User modifies an external item.
- AI performs an external action.
- Synchronization fails.
- Permissions change.
- An item is deleted.

The backend should track freshness rather than assume cached records are always current.

---

# 21. Background Services

The initial backend should support background tasks.

Potential jobs:

1. Calendar synchronization.
2. To Do synchronization.
3. Email synchronization.
4. Document indexing.
5. Embedding generation.
6. KPI recalculation.
7. Data freshness checks.
8. Reminder evaluation.
9. Failed-operation reconciliation.
10. Scheduled executive summaries.

Initial scheduling technology:



node-cron



For a localhost prototype, this is sufficient to begin.

However, node-cron alone does not provide durable job execution across crashes.

If reliability requirements increase, a persistent job queue may be introduced later.

---

# 22. Tool Execution Logging

## 22.1 Purpose

Every AI-requested tool execution should be traceable.

Existing model:



ToolExecution



## 22.2 Information to Record

- Conversation ID
- Tool name
- Sanitized input
- Sanitized output
- Execution status
- Approval status
- Execution time
- Duration
- Token usage
- Estimated cost
- External reference ID
- Error information

## 22.3 Example

CEO asks:

"Create a meeting tomorrow."

The system should record:



Tool: manageCalendar

Operation: create

Status: SUCCESS

External Event ID: \<provider ID>

Approval: APPROVED



Sensitive credentials must never be included.

## 22.4 Tool Logs vs Audit Logs

**ToolExecution**

Tracks tool execution.

**AuditLog**

Tracks business record changes.

A successful tool call may produce an audit record when it modifies business data.

---

# 23. Audit System

Existing model:



AuditLog



Audit records should capture:

- Entity type
- Entity ID
- Action
- Actor type
- Actor ID
- Previous values
- New values
- Timestamp

Examples:



TASK_CREATED

CAMPAIGN_UPDATED

BUDGET_CHANGED

DECISION_APPROVED

RECORD_ARCHIVED



Audit logs should be protected from ordinary modification.

---

# 24. Approval and Action Safety

Not every AI action should execute immediately.

## 24.1 Read-Only Actions

Examples:

- Search tasks.
- Retrieve KPI data.
- Read authorized calendar information.
- Analyze campaign performance.

These generally do not require confirmation.

## 24.2 Consequential Actions

Examples:

- Send an email.
- Cancel a meeting.
- Modify an approved budget.
- Archive important records.
- Approve a funding-related decision.
- Change business targets.

These should require explicit confirmation appropriate to their impact.

## 24.3 Approval Flow



AI proposes action

        |

Backend validates parameters

        |

User reviews exact action

        |

User approves

        |

Backend executes

        |

Result verified

        |

Execution logged



Approval must apply to the exact action and parameters.

The AI must not silently change recipients, amounts, or targets after approval.

---

# 25. Authentication and Authorization

The backend should enforce access control independently of the frontend.

Important requirements:

1. Authenticate the user.
2. Establish a valid application session.
3. Determine permissions.
4. Validate record-level access.
5. Restrict tool capabilities.
6. Protect sensitive information.

The original portal supported executive roles such as CEO, CRO, CMO, COO, CFO, CHRO, managers, contributors, and read-only users.

These roles are functional references.

The current 30-model database does not establish a complete new user-role authorization design.

That must be implemented deliberately.

---

# 26. AI Model Provider Architecture

## 26.1 Provider Abstraction

The backend should avoid tightly coupling the entire application to one model.

Example interface:



interface AIModelProvider {

  generateResponse(

    messages: unknown[],

    tools?: unknown[]

  ): Promise\<unknown>;

}



The actual interface should use validated TypeScript types.

## 26.2 Initial Provider

OpenAI API was selected as the initial direction.

However, the architecture should allow replacing the model provider.

Possible future options include:

- Azure OpenAI
- Other compatible external model APIs
- Local models

## 26.3 Cost Management

Track:

- Input tokens
- Output tokens
- Model calls
- Tool calls
- Estimated and actual costs where available
- Latency

The custom API-based architecture does not automatically consume Copilot Studio credits.

External model API charges still apply.

## 26.4 Optimization

Use AI only when reasoning or language understanding is necessary.

Avoid AI calls for:

- Simple database filters
- Arithmetic
- Standard CRUD validation
- Deterministic KPI calculations
- Routine synchronization

---

# 27. Proposed Backend Folder Structure

The current repository has no `backend/` directory. This is the proposed
structure for a new backend package under the repository root; the shared
Prisma schema, migration files, root package, and environment file remain
at the repository root.

```text
backend/

│

├── src/

│   │

│   ├── app.ts

│   ├── server.ts

│   │

│   ├── config/

│   │   └── env.ts

│   │

│   ├── plugins/

│   │   ├── prisma.ts

│   │   ├── auth.ts

│   │   ├── errors.ts

│   │   └── logging.ts

│   │

│   ├── routes/

│   │   ├── health.ts

│   │   ├── planning.ts

│   │   ├── tasks.ts

│   │   ├── campaigns.ts

│   │   ├── kpis.ts

│   │   ├── ai.ts

│   │   └── integrations.ts

│   │

│   ├── modules/

│   │   ├── planning/

│   │   ├── sales/

│   │   ├── marketing/

│   │   ├── finance/

│   │   ├── funding/

│   │   └── governance/

│   │

│   ├── ai/

│   │   ├── orchestrator.ts

│   │   ├── router.ts

│   │   ├── context-builder.ts

│   │   ├── tool-registry.ts

│   │   ├── model-provider.ts

│   │   │

│   │   └── tools/

│   │       ├── records.ts

│   │       ├── analytics.ts

│   │       ├── knowledge.ts

│   │       ├── calendar.ts

│   │       ├── mail.ts

│   │       └── memory.ts

│   │

│   ├── retrieval/

│   │   ├── sql-search.ts

│   │   ├── keyword-search.ts

│   │   ├── vector-search.ts

│   │   ├── hybrid-search.ts

│   │   └── indexer.ts

│   │

│   ├── integrations/

│   │   └── microsoft/

│   │       ├── oauth.ts

│   │       ├── graph-client.ts

│   │       ├── calendar.ts

│   │       ├── mail.ts

│   │       ├── todo.ts

│   │       └── onedrive.ts

│   │

│   ├── sync/

│   │   ├── sync-engine.ts

│   │   ├── reconcile.ts

│   │   └── worker.ts

│   │

│   ├── jobs/

│   │   ├── scheduler.ts

│   │   ├── kpi-refresh.ts

│   │   └── index-refresh.ts

│   │

│   └── lib/

│       ├── errors.ts

│       ├── permissions.ts

│       └── idempotency.ts

├── tests/

├── package.json

├── tsconfig.json

└── README.md

```

The following are shared repository-root files, not backend subdirectories:

```text
CXOA/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── prisma7.config.ts
├── .env
├── package.json
└── package-lock.json
```

Do not create every proposed file immediately.

Build modules incrementally.

---

# 28. Proposed Backend API Endpoints

These are new API design proposals, not confirmed existing routes.

| Method | Endpoint                         | Purpose                  |
| ------ | -------------------------------- | ------------------------ |
| GET    | `/api/v1/health`                 | Server health            |
| GET    | `/api/v1/health/db`              | Database connectivity    |
| GET    | `/api/v1/cycles`                 | List planning cycles     |
| POST   | `/api/v1/cycles`                 | Create planning cycle    |
| GET    | `/api/v1/cycles/:id`             | Retrieve cycle           |
| PATCH  | `/api/v1/cycles/:id`             | Update cycle             |
| GET    | `/api/v1/tasks`                  | Search tasks             |
| POST   | `/api/v1/tasks`                  | Create task              |
| GET    | `/api/v1/tasks/:id`              | Retrieve task            |
| PATCH  | `/api/v1/tasks/:id`              | Update task              |
| GET    | `/api/v1/campaigns`              | List campaigns           |
| POST   | `/api/v1/campaigns`              | Create campaign          |
| POST   | `/api/v1/campaigns/:id/expenses` | Record expense           |
| GET    | `/api/v1/kpis`                   | Retrieve KPIs            |
| GET    | `/api/v1/dashboard`              | Executive dashboard      |
| POST   | `/api/v1/ai/chat`                | AI conversation          |
| POST   | `/api/v1/ai/actions/:id/approve` | Approve pending action   |
| GET    | `/api/v1/integrations/status`    | Integration status       |
| POST   | `/api/v1/integrations/sync`      | Trigger authorized sync  |
| GET    | `/api/v1/audit`                  | Authorized audit history |

All endpoints must use validated request schemas.

No endpoints in this table are implemented yet. Phase 1 is limited to
health checks, PlanningCycle CRUD, and Task CRUD. Campaign, KPI,
dashboard, AI, integration, and audit-query routes belong to later
phases; do not scaffold or expose them as working APIs prematurely.

---

# 29. AI Evaluation Framework

We identified AI evaluation as an important architectural requirement.

The system should not be considered reliable merely because the model produces convincing responses.

## 29.1 Evaluation Dataset

Create approximately 30–50 realistic CEO prompts.

Categories:

1. SQL retrieval
2. Task filtering
3. KPI interpretation
4. Financial calculations
5. Cross-module analysis
6. Email retrieval
7. Document RAG
8. Calendar operations
9. Multi-step workflows
10. Memory retrieval
11. Approval enforcement
12. Error recovery

## 29.2 Metrics

Track:

- Tool selection accuracy
- Argument validity
- Task completion rate
- Factual accuracy
- Citation accuracy
- Unauthorized action rate
- Retrieval quality
- Response latency
- Token consumption
- Cost per request

## 29.3 Important Test

Example:

1. AI creates a meeting at 11 AM.
2. User manually changes it to 2 PM.
3. Synchronization runs.
4. User asks for the meeting time.

Expected behavior:

The assistant reports 2 PM, or clearly explains that synchronization is stale.

It must not confidently report the old execution-log value.

---

# 30. Implementation Roadmap

## Phase 0: Repository Inspection

**Status: Completed**

The repository, schema, API, frontend, package boundaries, and test setup have
been inspected. Continue to inspect the specific code touched by each ticket;
do not repeat setup or migrations without a concrete reason.

## Phase 1: Fastify + Prisma Backend

**Status: Completed for the current Project, PlanningCycle, and Task scope**

Fastify, Prisma, validation, health checks, CRUD routes, audit transactions,
and sanitized temporary-database error handling are implemented. Backend
type-checking and tests pass; database integration tests use `cxoa_test`.
Development token protection is not production authentication.

## Phase 2: Frontend Integration

**Status: Partially completed**

Project, PlanningCycle, and Task have API-backed create/read/update/delete
flows and repeatable browser coverage. Other business workspaces remain
localStorage-backed. Extend this phase only for an explicitly prioritized
business need; do not mistake local drafts for persisted records.

## Phase 3: Business Logic

**Status: Not implemented**

KPI calculations, budget tracking, campaign/sales analytics, and dashboard
aggregation remain future work. Implement deterministic, tested backend
services before asking AI to interpret their results.

## Phase 4: AI Orchestrator

**Status: First bounded Task orchestrator and OpenAI adapter implemented and mock-tested; API integration not started**

Continue with a bounded, read-only structured-data question-answering slice.
The approved Task query contract and shared, field-limited query service are
backed by a provider-neutral registry with one validated read-only tool. OpenAI
is the selected provider and `gpt-6-luna` the selected model. The adapter uses
local `OPENAI_API_KEY` configuration, stateless requests, a 15-second timeout,
zero retries, and at most one tool call. Orchestration, source grounding, and
persistence have mock/dedicated-database coverage; no live provider request has
been made. The next step is HTTP API integration, followed by the Assistant UI.
Do not enable write tools until real authentication/authorization, permissions,
approvals, and execution logging are implemented and tested. The staged
acceptance tests and dependencies are tracked in `TODO.md`.

## Phase 5: Microsoft Graph

**Status: Intentionally deferred**

Do not add Graph packages, authentication, synchronization, or external data
access as part of the initial AI slice. Revisit only when the user explicitly
starts the Microsoft integration milestone and its account, scopes, and data
handling requirements are available.

## Phase 6: Hybrid Retrieval and RAG

**Status: Architecture documented; implementation not started**

Structured business questions should use SQL/services. RAG requires an actual
authorized document source and ingestion need; neither is currently
implemented. Evaluate PostgreSQL full-text search first. Decide on embeddings,
dimensions, and vector storage only after a measured retrieval requirement.
Tests must prove source attribution, relevance, and idempotent re-ingestion
before this capability is described as available.

## Phase 7: Memory and Background Automation

**Status: Not implemented**

Memory behavior and background jobs remain deferred until a user-facing
workflow establishes their need, retention policy, and operational requirements.

## Phase 8: Testing and Hardening

**Status: In progress as a continuous requirement**

Backend checks, dedicated-database integration tests, and Playwright browser
tests already cover the current CRUD scope. Add focused unit, integration,
browser, mocked-provider, grounding, permission, and error tests with each new
vertical slice. Never claim AI capability without executing its relevant
tests.

---

# 31. Important Rules for GitHub Copilot

When working on this project, the coding assistant must follow these rules.

### Rule 1: Inspect Before Editing

Read the relevant existing files before modifying anything.

### Rule 2: Preserve Existing Functionality

Do not redesign unrelated code.

### Rule 3: Do Not Recreate the Database

The 30-model Prisma schema has already been migrated.

### Rule 4: No Unnecessary Installations

Check installed dependencies first.

### Rule 5: Separate AI From Business Logic

AI should not directly manipulate the database or perform authoritative financial calculations.

### Rule 6: Use Shared Backend Services

Frontend routes, AI tools, and background jobs must reuse the same business logic.

### Rule 7: Validate AI Actions

Every tool call must pass backend validation and permission checks.

### Rule 8: Maintain Auditability

Record consequential changes and tool executions.

### Rule 9: Use Selective Retrieval

Do not send entire databases or mailboxes to the AI model.

### Rule 10: Respect External Sources of Truth

Microsoft Graph remains authoritative for connected Microsoft records.

### Rule 11: Avoid Premature Complexity

No microservices or multi-agent orchestration unless genuinely required.

### Rule 12: Verify Completion

Never report a component as working without appropriate testing or evidence.

---

# 32. Current Project Status

| Component | Current status |
| --- | --- |
| PostgreSQL and Prisma schema/migration | Implemented; test writes use dedicated `cxoa_test`. |
| Fastify API and Project/PlanningCycle/Task CRUD | Implemented and covered by backend tests. |
| Project/PlanningCycle/Task frontend integration | Implemented and covered by Playwright browser tests. |
| Other business workspace persistence | Still localStorage-backed. |
| Authentication/authorization | Not implemented; local development token only. |
| AI Assistant UI | Placeholder only; no AI request is sent. |
| Conversation, Message, ToolExecution models | Used for bounded Task assistant persistence with 30-day retention; no AI HTTP endpoint is connected yet. |
| Memory, KnowledgeDocument, KnowledgeChunk models | Present in Prisma schema only; no memory or ingestion service uses them. |
| Shared Task query and provider-neutral tool registry | Implemented and tested; one bounded, read-only Task tool is exposed. |
| OpenAI adapter, bounded orchestrator, answer citations | Implemented and mock-tested; no live provider request or HTTP/UI integration yet. |
| Microsoft Graph, document synchronization, RAG, embeddings, vector search | Not implemented and intentionally deferred pending prerequisites. |
| Backend and browser test foundations | Implemented for the current CRUD and database outage/recovery behavior. |

---

# 33. Immediate Next Step

Core CRUD and initial frontend integration are complete for Project,
PlanningCycle, and Task. The first AI use-case contract, shared Task query,
provider-neutral read-only registry, bounded orchestrator, and OpenAI adapter
are implemented and mock-tested. `gpt-6-luna` is the selected model; no live API
request has been made. Next, establish bounded conversation and tool-execution
persistence before API/UI integration. Keep the initial slice separate from
Microsoft Graph, RAG, embeddings, and write-capable AI tools.

### Proposed first AI contract

- **Use case:** Answer a request to find Tasks by status, priority, owner,
  and/or due-date range. Do not call results "my tasks"; no user identity or
  record-level authorization exists.
- **User input:** One trimmed question, 1-1000 characters.
- **Tool input:** Strict optional filters only: schema `WorkStatus`, schema
  `PriorityLevel`, exact owner, inclusive ISO `dueAfter`/`dueBefore`. At least
  one filter is required; invalid values and inverted date ranges are rejected.
- **Data returned to the model:** At most 20 Tasks; only ID, title, owner,
  status, priority, and due date. Order due date ascending, null dates last,
  then ID ascending.
- **Answer:** `answered`, `no_results`, or `clarification_required`; cite only
  returned rows with Task ID, title, and the fields cited. Include `totalMatched`
  and `truncated` so capped results are not described as complete. No-result
  answers contain no sources.

The user approved this first-slice contract on 16 December 2026. It does not
authorize access outside the current development API.
The shared Task query service, approved-field projection, and single-tool
registry are implemented and tested; the model adapter, orchestration, and
answer/source formatting are still future work.

---

# 34. Outstanding Architecture Decisions

The following decisions remain open. Resolve each only when its implementation
phase is near; none blocks the initial read-only AI design:

1. What authentication, user identity, and authorization policy is needed
   before exposing AI or enabling write tools?
2. Which document source and access rules justify ingestion/RAG, and only then
   which embedding model, dimensions, and retrieval storage are appropriate?
3. Which approval UI and permission checks are required before any write tool?
4. Resolve KPI history, campaign/revenue rules, Graph permissions/sync
   freshness, and backup policy in their respective later implementation
   phases.

The existing one-orchestrator design, SQL for structured facts, selective
retrieval, validated backend tools, and no-premature-vector-database direction
remain the working architecture. They are design decisions, not implemented
capabilities.

---

# 35. Project Handoff Instructions

When continuing development in another session, use the following context.

**Project:** 90 Days CEO AI Operating System\
&#x20;**Repository:** `sroy154/CXOA`\
&#x20;**Working directory:** `C:\I-02\CXOA`\
&#x20;**Database:** `ceo_portal`\
&#x20;**Database engine:** PostgreSQL 19\
&#x20;**ORM:** Prisma 7.10.1\
&#x20;**Schema:** 30 migrated application models\
&#x20;**Migration:** `20261215092554_init_ceo_portal`\
&#x20;**Prisma configuration:** `prisma7.config.ts`\
&#x20;**Development environment:** Windows + VS Code + GitHub Copilot

### Confirmed Progress

- Database and Prisma schema/migration are established; Prisma Client is
  generated from the root schema.
- Fastify/Prisma CRUD for Project, PlanningCycle, and Task is implemented and
  tested using the dedicated test database.
- Those three workspaces are API-backed and have Playwright browser coverage.
- Database outage/recovery behavior has controlled mock coverage.
- AI orchestrator and provider adapter are mock-tested but not connected to an
  API/UI; Graph integration and RAG remain unimplemented.

### Architecture Decisions

- One modular Fastify backend.
- One AI orchestrator.
- Reusable backend tools.
- Dynamic workflow planning.
- PostgreSQL for structured business data.
- Hybrid SQL, keyword and semantic retrieval.
- RAG for relevant emails and documents.
- Conversation context management and persistent memory.
- Possible future Microsoft Graph integration; account and permissions remain
  to be confirmed in that milestone.
- Local synchronized external-data cache.
- Execution logging and audit.
- Deterministic KPI calculations.
- Controlled AI actions and approvals.

### Immediate Work

Follow the dependency-ordered AI tickets in `TODO.md`; do not repeat completed
database/API setup or start Graph, RAG, or write-tool implementation early.

Do not repeat completed database setup.

Do not assume planned components already exist.

Do not install dependencies without checking.

Do not change unrelated frontend functionality.

---

# 36. Final Architecture Principle

The system must maintain a clear separation of responsibilities.

**PostgreSQL stores reliable business information.**

**Backend services enforce business rules, calculate metrics, and execute operations.**

**The AI orchestrator understands requests, selects tools, reasons over evidence, and coordinates workflows.**

**Hybrid retrieval supplies relevant structured and unstructured information.**

**The synchronization engine keeps external information current.**

**Execution logs and audit history preserve traceability.**

All of these components should work together as one practical, modular, AI-powered CEO operating system.

---
