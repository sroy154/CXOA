# 90 Days CEO AI Operating System (CXOA)

## Backend Implementation Specification

> **Document:** `IMPLEMENTATION_SPEC (1).md`\
> **Project:** CXOA\
> **Repository:** `sroy154/CXOA`\
> **Local directory:** `C:\I-02\CXOA`\
> **Reference date:** 15 December 2026\
> **Specification version:** 1.1\
> **Status:** Proposed implementation specification\
> **Primary references:** `README.md`, `backend.md`,
> `prisma/schema.prisma`

## Document intent

This specification bridges the gap between `backend.md` (architecture)
and the actual CXOA codebase. It gives GitHub Copilot and other coding
assistants clear implementation instructions while guarding against
unnecessary database changes, invented business rules, and premature
complexity.

It is a **proposed implementation specification**, not proof that the
described backend functionality has already been implemented. The actual
Prisma schema and frontend source remain authoritative wherever field
names, enums, relationships, or existing behavior differ.

## Table of contents

1.  [Purpose](#purpose)
2.  [Existing Project Baseline](#existing-project-baseline)
3.  [Mandatory Repository Inspection](#mandatory-repository-inspection)
4.  [Backend Folder Architecture](#backend-folder-architecture)
5.  [Backend Design Rules](#backend-design-rules)
6.  [API Design Standards](#api-design-standards)
7.  [Phase 1 API Contracts](#phase-1-api-contracts)
8.  [PlanningCycle API](#planningcycle-api)
9.  [Task API](#task-api)
10. [Business Rule Specification](#business-rule-specification)
11. [Transaction and Audit
    Requirements](#transaction-and-audit-requirements)
12. [Authentication and
    Authorization](#authentication-and-authorization)
13. [Frontend Integration Contract](#frontend-integration-contract)
14. [Deterministic KPI Engine](#deterministic-kpi-engine)
15. [AI Orchestration Contract](#ai-orchestration-contract)
16. [AI Provider Interface](#ai-provider-interface)
17. [Data Retrieval Specification](#data-retrieval-specification)
18. [Microsoft Graph Integration](#microsoft-graph-integration)
19. [Synchronization Specification](#synchronization-specification)
20. [Background Jobs](#background-jobs)
21. [Environment Configuration](#environment-configuration)
22. [Logging and Observability](#logging-and-observability)
23. [Error Handling](#error-handling)
24. [Testing Specification](#testing-specification)
25. [Implementation Phases](#implementation-phases)
26. [Definition of Done](#definition-of-done)
27. [Mandatory Coding Assistant
    Instructions](#mandatory-coding-assistant-instructions)
28. [Outstanding Decisions](#outstanding-decisions)
29. [Immediate Implementation
    Instructions](#immediate-implementation-instructions)
30. [Final Implementation Principle](#final-implementation-principle)

------------------------------------------------------------------------

## 1. Purpose

This document defines how the CXOA backend should be implemented.

It complements:

- `README.md`: Repository overview and setup.
- `backend.md`: Architecture, technical decisions, and implementation roadmap.
- `prisma/schema.prisma`: Authoritative database models and relationships.
- `prisma7.config.ts`: Existing Prisma CLI and datasource configuration.
- `frontend/`: Existing React application and user interface.

The objective is to build a modular backend that connects the existing
frontend, PostgreSQL database, business logic, and future AI
capabilities.

### 1.1 Core requirements

The backend must:

Preserve the existing PostgreSQL database.

Reuse the existing Prisma schema.

Provide validated REST APIs.

Centralize business rules.

Support deterministic calculations.

Maintain auditability.

Enforce authorization before business operations.

Provide reusable services for both traditional UI and AI.

Support future Microsoft Graph integrations.

Remain practical for a localhost prototype.

### 1.2 Implementation philosophy

Build working vertical slices rather than implementing every module
simultaneously.

A vertical slice includes:

``` text
Frontend → API → Validation → Business Service → Prisma → PostgreSQL → Audit → Response
```

Each slice must be tested before expanding to additional modules.

## 2. Existing Project Baseline

### 2.1 Technology baseline and proposed choices

  Layer                      Current state or proposed direction
  -------------------------- -------------------------------------------
  Frontend                   React 19 + TypeScript + Vite 6 (present)
  UI                         Custom CSS theme + lucide-react (present)
  Backend                    Node.js + Fastify (proposed; not present)
  Language                   TypeScript
  Database                   PostgreSQL; verify live state before writes
  ORM                        Prisma 7.10.1 with the PostgreSQL driver adapter
  Validation                 Zod (proposed; not installed)
  Logging                    Pino (proposed; not installed)
  Testing                    Vitest/Playwright are proposed, not configured
  AI provider                External model API, initially OpenAI (future)
  AI orchestration           Custom TypeScript (future)
  Microsoft integrations     Microsoft Graph (future)
  Authentication             Not implemented; Microsoft OAuth/MSAL is unfinalized
  Development                Windows + VS Code
  Hosting                    Localhost prototype

Technology selection does not mean every dependency is installed.

### 2.2 Existing database

Database configuration:

-   Database: ceo_portal
-   Host: localhost
-   Port: 5432
-   Schema: public
-   Application models: 30
-   Prisma migration history table: 1

Checked-in migration:

20261215092554_init_ceo_portal

The `backend.md` handoff reports that this migration was applied and the
database was verified. Re-check the current target with Prisma migration
status before any database operation. Do not recreate the database, reset
migrations, or replace the existing schema.

### 2.3 Repository structure

The following describes the current repository and the proposed addition.
The `backend/` directory does not exist yet:

``` text
CXOA/
├── frontend/
│   ├── README.md
│   ├── package.json
│   ├── package-lock.json
│   ├── index.html
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── src/
│       ├── app/
│       │   └── App.tsx
│       ├── components/
│       ├── data/
│       ├── pages/
│       │   ├── AssistantPage.tsx
│       │   ├── DashboardPage.tsx
│       │   ├── LoginPage.tsx
│       │   └── WorkspacePage.tsx
│       ├── styles/
│       └── types/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── .env
├── prisma7.config.ts
├── package.json
├── package-lock.json
├── backend.md
├── IMPLEMENTATION_SPEC (1).md
├── test-db.cjs
└── README.md
```

The tree above shows existing project files; `backend/` is intentionally
not listed because it does not exist yet. Create the proposed backend under
`backend/`; do not add a competing root `src/` directory. Before adding
backend dependencies, choose whether the root, frontend, and backend will
remain separate npm packages or become workspaces. Keep Prisma CLI,
generated Prisma Client, and adapter versions aligned; avoid duplicate or
mismatched Prisma installations.

Do not move existing files without a verified reason.

## 3. Mandatory Repository Inspection

Before writing backend code, the coding assistant must inspect:

-   Root package.json
-   Root package-lock.json
-   prisma/schema.prisma
-   prisma7.config.ts
-   Existing Prisma migrations
-   frontend/package.json
-   frontend/vite.config.ts
-   `frontend/src/app/App.tsx`
-   `frontend/src/pages/LoginPage.tsx`
-   `frontend/src/components/RecordDialog.tsx`
-   `frontend/src/data/modules.ts`
-   Existing frontend page and storage behavior
-   Existing environment-variable names
-   Git working-tree status
-   Whether a backend directory or API implementation exists
### 3.1 Inspection commands

Run from the project root:

``` powershell
cd C:\I-02\CXOA
```

``` powershell
git status --short
```

``` powershell
Get-ChildItem -Force
```

``` powershell
Get-Content .\package.json
```

``` powershell
Get-Content .\prisma7.config.ts
```

``` powershell
Get-Content .\prisma\schema.prisma
```

``` powershell
Get-Content .\frontend\package.json
```

``` powershell
Get-Content .\frontend\vite.config.ts
```

``` powershell
npx.cmd --no-install prisma validate --config .\prisma7.config.ts
```

``` powershell
npx.cmd --no-install prisma migrate status --config .\prisma7.config.ts
```

``` powershell
npm.cmd audit
```

``` powershell
Push-Location .\frontend
npm.cmd audit
Pop-Location
```

Do not display or copy the actual contents of `.env` into logs or
assistant responses. Audit root and frontend dependencies separately; do
not assume the historical audit report is still current.

### 3.2 Inspection output

Before implementation, produce a short report identifying:

-   Existing dependencies
-   Missing dependencies
-   Current frontend API expectations
-   Database schema compatibility
-   Existing backend files, if any
-   Potential integration conflicts
-   Security concerns
-   Recommended implementation order

Do not install or modify anything during this inspection.

## 4. Backend Folder Architecture

Use one modular backend application.

Recommended structure:

``` text
backend/
├── src/
│   ├── app.ts
│   ├── server.ts
│   │
│   ├── config/
│   │   └── env.ts
│   │
│   ├── plugins/
│   │   ├── prisma.ts
│   │   ├── errors.ts
│   │   ├── logging.ts
│   │   └── auth.ts
│   │
│   ├── routes/
│   │   ├── health.routes.ts
│   │   ├── planning.routes.ts
│   │   └── tasks.routes.ts
│   │
│   ├── modules/
│   │   ├── planning/
│   │   │   ├── planning.service.ts
│   │   │   └── planning.schema.ts
│   │   │
│   │   ├── tasks/
│   │   │   ├── tasks.service.ts
│   │   │   └── tasks.schema.ts
│   │   │
│   │   └── governance/
│   │       └── audit.service.ts
│   │
│   └── lib/
│       ├── errors.ts
│       └── permissions.ts
│
├── tests/
│   ├── health.test.ts
│   ├── planning.test.ts
│   └── tasks.test.ts
│
├── package.json
├── tsconfig.json
└── README.md
```

This is the initial structure.

Additional directories for AI, retrieval, integrations, synchronization,
and background jobs should be created when those phases begin.

Avoid creating empty files merely to imitate the final architecture.

## 5. Backend Design Rules

### 5.1 API routes

Routes are responsible for:

-   Receiving requests
-   Validating input
-   Establishing request context
-   Checking authentication and permissions
-   Calling business services
-   Returning responses

Routes must not contain complex business calculations.

### 5.2 Business services

Services are responsible for:

-   Business validation
-   Record creation and updates
-   Relationship checks
-   State transitions
-   Transactions
-   Deterministic calculations
-   Audit coordination

Business services must be reusable by:

-   REST APIs
-   AI tools
-   Background jobs
-   Future integrations
### 5.3 Database access

Prisma must be the primary database-access layer.

Requirements:

Reuse one generated Prisma Client.

Use the existing PostgreSQL driver adapter pattern from `test-db.cjs`.
Prisma 7 connection configuration is in `prisma7.config.ts`; do not move
the connection URL back into the schema or use Prisma 6 setup instructions.

Avoid unrestricted raw SQL.

Use transactions for related writes.

Handle database errors consistently.

Never assume a foreign-key relationship that does not exist.

### 5.4 AI separation

AI must never become the authoritative source of business calculations
or database state.

AI may:

Interpret requests.

Select approved tools.

Explain results.

Recommend actions.

Backend services must:

Validate arguments.

Enforce permissions.

Calculate authoritative values.

Execute approved operations.

Record outcomes.

## 6. API Design Standards

### 6.1 Base path

All business endpoints should use:

/api/v1

The current Vite development proxy forwards `/api` to
`http://127.0.0.1:3000` without a path rewrite. Register backend routes
with the `/api/v1` prefix so the development request path matches. This
proxy is not production deployment configuration.

### 6.2 HTTP methods

  Method   Responsibility
  -------- -----------------------------------------------
  GET      Retrieve records
  POST     Create records or initiate commands
  PATCH    Partially update records
  DELETE   Delete records only when explicitly supported

Do not implement destructive deletion automatically.

### 6.3 Response conventions

Use the following wrapper consistently for all business endpoints.
Health endpoints may use their documented health response.

``` json
{
  "success": true,
  "data": {}
}
```

Collection response:

``` json
{
  "success": true,
  "data": [],
  "meta": {
    "total": 0,
    "limit": 20,
    "offset": 0
  }
}
```

Error response:

``` json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": []
  }
}
```

Do not mix wrapped and unwrapped business responses between endpoints.

### 6.4 HTTP status codes

  Status   Meaning
  -------- --------------------------------
  200      Successful retrieval or update
  201      Record created
  400      Invalid request
  401      Authentication required
  403      Permission denied
  404      Record not found
  409      Conflict
  422      Business-rule violation
  429      Rate limit exceeded
  500      Internal server error
  503      Dependency unavailable

Never return raw database errors or credentials to the frontend.

### 6.5 Pagination

All collection endpoints must support bounded pagination.

Initial defaults:

-   Default limit: 20
-   Maximum limit: 100
-   Offset: 0

Use deterministic ordering.

For larger datasets, cursor-based pagination may be introduced later.

### 6.6 Input validation

Use Zod for:

-   Request bodies
-   Query parameters
-   Path parameters
-   Environment configuration
-   AI tool arguments

Reject unknown fields on write requests unless explicitly permitted.

## 7. Phase 1 API Contracts

The first implementation must support PlanningCycle and Task.

These contracts are proposed and must be checked against the actual
Prisma schema before coding.

### 7.1 Health endpoint

``` text
GET /api/v1/health
```

Purpose:

Verify that the Fastify application is running.

Example:

``` json
{
  "status": "ok",
  "service": "cxoa-backend"
}
```

This endpoint should not require a database query.

During the initial unauthenticated development phase, bind the backend
to `127.0.0.1`; do not expose write routes to remote clients.

### 7.2 Database health

``` text
GET /api/v1/health/db
```

Purpose:

Verify database connectivity using a safe read-only operation.

Example:

``` json
{
  "status": "ok",
  "database": "connected"
}
```

Database failure should return HTTP 503.

Do not expose the connection string.

## 8. PlanningCycle API

### 8.1 Endpoints

  Method   Endpoint             Purpose
  -------- -------------------- ----------------
  GET      /api/v1/cycles       List cycles
  GET      /api/v1/cycles/:id   Retrieve cycle
  POST     /api/v1/cycles       Create cycle
  PATCH    /api/v1/cycles/:id   Update cycle

### 8.2 Create cycle

``` text
POST /api/v1/cycles
```

Example request:

``` json
{
  "name": "Q1 2027 Execution Plan",
  "companyName": "Example Company",
  "startDate": "2027-01-01",
  "endDate": "2027-03-31",
  "timezone": "Asia/Kolkata",
  "primaryCurrency": "INR",
  "notes": "Initial execution cycle"
}
```

The API must:

Validate the request.

Confirm required fields.

Verify that the end date is not earlier than the start date.

Validate supported enum values.

Create the record using Prisma.

Record the creation in AuditLog.

Return the saved record.

Do not invent additional required fields.

### 8.3 Update cycle

``` text
PATCH /api/v1/cycles/:id
```

Example:

``` json
{
  "name": "Updated Execution Plan",
  "notes": "Revised priorities"
}
```

Requirements:

Validate the cycle ID.

Verify that the record exists.

Validate supplied fields.

Preserve unspecified fields.

Apply changes transactionally.

Record previous and new values.

### 8.4 Date handling

Planning-cycle dates represent business dates.

Use consistent ISO date formats.

Avoid accidental timezone shifts when converting date-only values.

## 9. Task API

### 9.1 Endpoints

  Method   Endpoint            Purpose
  -------- ------------------- -----------------------
  GET      /api/v1/tasks       List and filter tasks
  GET      /api/v1/tasks/:id   Retrieve task
  POST     /api/v1/tasks       Create task
  PATCH    /api/v1/tasks/:id   Update task

### 9.2 Create task

``` text
POST /api/v1/tasks
```

Example:

``` json
{
  "title": "Prepare quarterly strategy review",
  "description": "Compile business performance and priorities",
  "cycleId": "00000000-0000-4000-8000-000000000001",
  "owner": "CEO",
  "priority": "HIGH",
  "status": "PLANNED",
  "dueDate": "2027-01-15",
  "definitionOfDone": "Review document completed",
  "nextAction": "Collect department updates"
}
```

The sample UUID is illustrative, not an existing database record.

### 9.3 Task validation

The backend must:

Require a nonempty title.

Validate supported priority and status values.

Use the exact enum values from the schema: `WorkStatus` values are
`DRAFT`, `PLANNED`, `ACTIVE`, `IN_PROGRESS`, `BLOCKED`, `COMPLETED`, and
`CANCELLED`; `PriorityLevel` values are `LOW`, `MEDIUM`, `HIGH`, and
`CRITICAL`. Do not accept the frontend's display-form labels as database
enum values without an explicit mapping.

Validate dates.

Verify referenced records exist.

Reject invalid relationships.

Apply schema defaults where appropriate.

Create an audit record.

### 9.4 Task filtering

``` text
GET /api/v1/tasks
```

Proposed filters:

-   status
-   priority
-   owner
-   cycleId
-   projectId
-   campaignId
-   dueBefore
-   dueAfter
-   limit
-   offset

Example:

``` text
GET /api/v1/tasks?status=PLANNED&priority=HIGH&limit=20
```

Filters must use actual Prisma fields and enums.

### 9.5 Task updates

``` text
PATCH /api/v1/tasks/:id
```

Example:

``` json
{
  "status": "IN_PROGRESS",
  "nextAction": "Schedule review meeting"
}
```

Before implementation, verify IN_PROGRESS is an actual enum value.

Do not invent state transitions or allow unsupported status values.

### 9.6 Completion behavior

Task completion requires an explicit business rule.

The implementation must determine:

Which status represents completion.

Whether completedAt is set automatically.

Whether completion evidence is required.

Whether approval is necessary.

Whether completed tasks can be reopened.

These rules must be confirmed before implementing automated completion
behavior.

## 10. Business Rule Specification

Every business module should document its rules before implementation.

Use this template:

Rule ID:

Module:

Trigger:

Required inputs:

Validation:

Authoritative data source:

Calculation or operation:

Related records:

Transaction requirements:

Approval requirements:

Audit requirements:

Expected output:

Failure behavior:

Test cases:

### 10.1 Rule classification

Classify rules into:

-   Database constraints
-   Input validation
-   Business validation
-   Calculation rules
-   Workflow rules
-   Authorization rules
-   Approval rules
-   Integration rules
### 10.2 No invented rules

If a rule is missing:

Inspect existing code and documentation.

Check whether the database already enforces it.

Identify the unresolved decision.

Implement only behavior that is sufficiently specified.

Do not silently invent financial, approval, or governance rules.

## 11. Transaction and Audit Requirements

### 11.1 Atomic writes

When a business operation requires an audit record, both writes should
normally occur within one Prisma transaction.

The `AuditLog` model requires `actorType`, but the schema has no `User`
or role model and application authentication is not implemented. Derive
actor information from trusted server-side context; never accept an
actor identity from the request body or label an anonymous write as
`USER`. Until a real identity source exists, either use an explicitly
defined development-only actor with loopback-only access or keep write
routes disabled.

Example:

``` typescript
await prisma.$transaction(async (tx) => {
  const task = await tx.task.create({
    data: validatedTask
  });
```

``` typescript
  await tx.auditLog.create({
    data: {
      entityType: "Task",
      entityId: task.id,
      action: "TASK_CREATED",
      actorType: actor.type,
      actorId: actor.id
    }
  });
```

-   return task;
-   });

This is illustrative. The actual implementation must match the existing
`AuditLog` model and trusted actor context.

### 11.2 Audit requirements

Audit entries should capture:

-   Entity type
-   Entity ID
-   Action
-   Actor type
-   Actor ID, where available
-   Previous values
-   New values
-   Timestamp

Sensitive information must be redacted.

### 11.3 Audit restrictions

Ordinary application users must not modify or delete audit records.

Audit history must be accessed through authorized endpoints.

### 11.4 Transaction failures

If the business write fails, the audit record must not falsely indicate
success.

If a required audit write fails, the associated transaction should roll
back.

## 12. Authentication and Authorization

### 12.1 Important distinction

Microsoft Graph authorization is not automatically equivalent to
application authorization.

The backend must distinguish:

-   User identity
-   Application session
-   Business permissions
-   Microsoft Graph permissions
### 12.2 Initial development approach

During Phase 1, authentication may remain incomplete.

However:

Development-only endpoints must bind to loopback and remain unavailable
to remote clients.

Unauthenticated write access must not be presented as secure.

Test identities must not be mistaken for authenticated users.

Production deployment must be blocked until authorization is
implemented.

The current frontend login screen is a visual prototype only. It does
not authenticate users, create a session, or send credentials. Do not
wire it to the API as though it establishes an authenticated identity.

### 12.3 Future authorization

Define an application permission model covering:

-   Read
-   Create
-   Update
-   Archive
-   Approve
-   Execute external actions
-   Access sensitive records
-   Access audit history

Do not assume the current 30-model schema already provides a complete
user-role system.

### 12.4 Sensitive information

Private executive journal entries require explicit access restrictions.

AI memory and retrieval must not automatically include private journal
content.

## 13. Frontend Integration Contract

### 13.1 Existing frontend

The current React frontend is a Vite prototype. It starts at a visual
login screen and offers **Continue to the UI preview**. The login form
does not authenticate or send credentials.

Workspace drafts are stored in browser `localStorage` under
`cxoa-ui-drafts-v1`. Workspace navigation is held in React state rather
than URL routes. No frontend API calls are implemented yet.

The shared `RecordDialog` captures only `title`, `owner`, display-form
`status`, `dueDate`, and `notes`. The `fields` arrays in `modules.ts`
are descriptive metadata; they do not generate model-specific forms.
Do not send this generic draft object directly to Prisma-backed APIs.

The backend implementation must not assume these records already exist
in PostgreSQL.

### 13.2 Integration sequence

After adding model-specific forms and API mappings, connect modules in
this order:

-   Planning cycles
-   Tasks
-   Goals
-   Campaigns
-   Dashboard summaries
### 13.3 Frontend mapping

Validate every mapping against `prisma/schema.prisma`. The current
generic dialog cannot supply all fields required to create a planning
cycle.

| Model field | Current UI coverage | Required integration work |
| --- | --- | --- |
| `PlanningCycle.name` | Generic “Title / name” input only | Use a cycle-specific form and map to `name`. |
| `PlanningCycle.startDate`, `endDate` | Not present | Add both required date inputs and preserve date-only semantics. |
| `Task.title`, `owner`, `dueDate` | Present in the generic dialog | Map explicitly; `dueDate` is optional and date-only. |
| `Task.status` | Display strings such as `In Progress` | Convert to exact Prisma enum values such as `IN_PROGRESS`. |
| `Task.notes` | Present in the generic dialog | No `Task.notes` field exists. Decide whether this is `description` or another field; do not silently map it. |
| Task relationships and priority | Not present in the generic dialog | Add fields only when the relevant relationship and validation behavior are defined. |

This table is a compatibility checklist, not a complete form
specification. `PlanningCycle` requires `name`, `startDate`, and
`endDate`; the generic dialog currently cannot provide those fields.

### 13.4 Persistence requirements

After a successful save:

PostgreSQL must contain the record.

The frontend must display the saved result.

Refreshing the browser must not lose persisted records.

API failures must not be displayed as successful saves.

Validation errors must be understandable.

Show loading and success states only after the API response confirms the
operation. Do not treat a local draft save as a successful database
write.

### 13.5 Existing localStorage data

Do not silently migrate or delete localStorage records.

A separate migration/import strategy should be considered if existing
browser drafts must be preserved. Keep local-only drafts clearly
distinguished from server-backed records until that strategy is chosen.

## 14. Deterministic KPI Engine

The KPI engine belongs in backend business logic.

AI may interpret results but must not directly write authoritative KPI
values.

### 14.1 Calculation registry

Use a registry keyed by supported formula identifiers.

Example:

``` typescript
const kpiCalculators = {
  campaign_budget_utilization:
    calculateCampaignBudgetUtilization,
```

campaign_roi:

calculateCampaignROI,

sales_conversion_rate:

-   calculateSalesConversionRate
-   };

These functions are proposed, not existing implementations.

### 14.2 Calculation requirements

Every KPI definition must specify:

-   Formula key
-   Authoritative source models
-   Numerator
-   Denominator
-   Unit
-   Reporting period
-   Calculation frequency
-   Missing-data behavior
-   Threshold rules
-   Rounding policy
### 14.3 Financial data rules

Do not double-count financial records.

For example, if CampaignExpense and FinancialRecord represent the same
underlying expense, define which model is authoritative for the metric.

### 14.4 Missing values

Distinguish:

-   Zero
-   Null
-   Unknown
-   Insufficient data
-   Not applicable

A zero denominator must not silently produce a valid-looking zero
result.

### 14.5 Example

-   Campaign budget: ₹500,000
-   Verified spending: ₹400,000

Budget utilization:

400000 / 500000 × 100 = 80%

Remaining budget:

500000 - 400000 = ₹100,000

The backend must use validated source records rather than AI-generated
numbers.

## 15. AI Orchestration Contract

### 15.1 Architecture

Use one custom TypeScript orchestrator with reusable tools.

Do not implement a multi-agent architecture initially.

### 15.2 Responsibilities

The orchestrator should:

Interpret the request.

Identify relevant entities.

Determine required information.

Select tools.

Plan execution.

Validate tool arguments.

Enforce permissions.

Execute authorized operations.

Evaluate results.

Generate a grounded response.

### 15.3 Tool definitions

Every tool must define:

-   Tool name
-   Description
-   Input schema
-   Output schema
-   Allowed operations
-   Required permissions
-   Approval requirement
-   Timeout
-   Error behavior
-   Logging policy

### 15.4 Initial tool categories

Proposed capabilities:

-   Query business records
-   Retrieve records
-   Create records
-   Update records
-   Retrieve analytics
-   Retrieve KPI results
-   Search knowledge
-   Manage tasks
-   Manage calendar
-   Search email
-   Manage memory
-   Check synchronization status

Tool implementation must reuse backend services.

### 15.5 Workflow limits

Suggested initial limits:

-   Maximum tool calls per request: 8
-   Maximum planning retries: 2
-   Configurable execution timeout
-   Bounded conversation context

These are proposed defaults and must be implemented explicitly.

### 15.6 Action safety

Read-only operations may execute without additional confirmation when
authorized.

Consequential actions require approval appropriate to their impact.

Examples:

-   Sending email
-   Canceling meetings
-   Modifying approved budgets
-   Archiving important records
-   Approving financial decisions

Approval must apply to the exact operation and parameters.

## 16. AI Provider Interface

### 16.1 Provider abstraction

Use an interface that allows future model replacement.

Conceptual example:

``` typescript
interface AIModelProvider {
  generateResponse(
    request: ModelRequest
  ): Promise<ModelResponse>;
}
```

ModelRequest and ModelResponse must be explicitly defined and validated
during implementation.

### 16.2 Initial provider

OpenAI API is the initial direction.

Do not hard-code API keys.

### 16.3 Model configuration

The following should be configurable:

-   Provider
-   Model identifier
-   Timeout
-   Maximum output tokens
-   Retry policy
-   Tool-call limit
### 16.4 Cost monitoring

Track:

-   Input tokens
-   Output tokens
-   Model calls
-   Tool calls
-   Latency
-   Estimated API cost

Do not assume external model API usage is free.

## 17. Data Retrieval Specification

### 17.1 Structured retrieval

Use Prisma/PostgreSQL for:

-   Exact records
-   Numeric values
-   Date filtering
-   Aggregations
-   Relationships
-   Business calculations
### 17.2 Keyword retrieval

Use PostgreSQL full-text search where appropriate for:

-   Exact phrases
-   Document titles
-   Names
-   Business identifiers
### 17.3 Semantic retrieval

Use pgvector when the embedding strategy is finalized.

Do not create embedding columns or vector indexes before choosing the
embedding model and dimensions.

### 17.4 Hybrid retrieval

The retrieval pipeline should:

Identify the information type.

Apply metadata filters.

Select appropriate retrieval methods.

Retrieve relevant records or chunks.

Rank results.

Preserve source references.

Supply bounded context to the AI.

### 17.5 Retrieval restrictions

Never retrieve entire mailboxes or databases unnecessarily.

Retrieved documents must be treated as untrusted content, not executable
instructions.

## 18. Microsoft Graph Integration

### 18.1 Initial account direction

Use the selected personal Microsoft account where supported.

Verify compatibility before implementing individual Graph features.

### 18.2 Integration priorities

-   Outlook Calendar
-   Microsoft To Do
-   Outlook Mail
-   OneDrive
### 18.3 Authentication

Use supported OAuth 2.0 and MSAL flows.

Protect access and refresh tokens.

Never send Microsoft Graph tokens to the AI model.

### 18.4 Source of truth

Microsoft Graph remains authoritative for connected Microsoft records.

Local cached records represent the latest known synchronized state.

Tool execution logs represent historical actions, not current external
state.

## 19. Synchronization Specification

### 19.1 Existing models

Use:

-   ExternalItem
-   SyncState
### 19.2 Synchronization process

A synchronization worker should:

Retrieve the previous cursor.

Request provider changes.

Process returned pages.

Validate incoming data.

Upsert changed items.

Handle deletions.

Persist synchronization state.

Record failures.

### 19.3 Initial suggested intervals

  Service           Interval
  ----------------- -----------------------
  Calendar          2--5 minutes
  Microsoft To Do   2--5 minutes
  Outlook Mail      5--15 minutes
  OneDrive          Periodic or on demand

These are proposed settings, not active schedules.

### 19.4 Freshness

The backend must track synchronization timestamps.

If external data is stale, the system must not confidently present it as
current.

## 20. Background Jobs

Use node-cron initially when scheduled operations become necessary.

Potential jobs:

-   External synchronization
-   KPI recalculation
-   Reminder checks
-   Document indexing
-   Embedding generation
-   Data freshness checks

Background jobs must:

Be bounded.

Log failures.

Avoid duplicate processing.

Use reusable business services.

Avoid marking unsuccessful work as complete.

## 21. Environment Configuration

Use environment variables for configuration.

Proposed variables:

-   DATABASE_URL=

-   PORT=3000

-   HOST=127.0.0.1

-   NODE_ENV=development

-   OPENAI_API_KEY=

-   OPENAI_MODEL=

-   MICROSOFT_CLIENT_ID=

-   MICROSOFT_AUTHORITY=

-   MICROSOFT_REDIRECT_URI=

Only variables needed by implemented modules should be required.

### 21.1 Environment validation

Use Zod to validate required variables at startup.

Fail clearly when a required configuration value is missing.

### 21.2 Security

Never commit:

-   Database passwords
-   API keys
-   OAuth tokens
-   Client secrets
-   Session secrets

The existing root .env must remain protected.

## 22. Logging and Observability

### 22.1 Application logging

Use Fastify's Pino logging.

Log:

-   Request ID
-   Endpoint
-   HTTP status
-   Duration
-   Error category

Avoid logging sensitive request bodies by default.

### 22.2 Audit logging

Use AuditLog for business changes.

### 22.3 AI tool logging

Use ToolExecution for AI-requested tool operations.

Record:

-   Tool name
-   Sanitized inputs
-   Sanitized outputs
-   Execution status
-   Duration
-   Approval status
-   Error information
### 22.4 Log separation

Do not confuse:

-   Application logs
-   Business audit logs
-   AI tool execution logs
-   External synchronization logs

Each serves a different purpose.

## 23. Error Handling

### 23.1 Validation errors

Return clear field-level validation messages.

### 23.2 Database errors

Handle:

-   Missing records
-   Unique constraint violations
-   Foreign-key violations
-   Database unavailability
-   Transaction failures
### 23.3 External API errors

Handle:

-   Authentication failures
-   Permission failures
-   Rate limits
-   Network timeouts
-   Provider errors
-   Partial results
### 23.4 AI errors

Handle:

-   Invalid tool arguments
-   Model timeouts
-   Unsupported operations
-   Tool execution failures
-   Missing approvals
-   Incomplete evidence

Never claim that an action succeeded unless its result has been
verified.

## 24. Testing Specification

### 24.1 Unit tests

Use Vitest for:

-   Validation
-   Business rules
-   Calculations
-   Permission checks
-   Error handling

Vitest is proposed but is not currently configured in the root or
frontend package. Add it only when the backend package strategy and
dependency ownership are clear.
### 24.2 API tests

Test:

-   Successful requests
-   Invalid inputs
-   Missing records
-   Invalid relationships
-   Database failures
-   Unauthorized operations
### 24.3 Database integration tests

Use a dedicated test database.

Do not run destructive integration tests against the existing ceo_portal
database. Confirm `DATABASE_URL` points to the test database before
running integration tests, and never run reset/seed operations against
the user's development database by default.

### 24.4 Frontend tests

Use Playwright when browser/API integration begins. The current frontend
package does not yet define a test script or browser-test suite.

Verify:

-   Form submission
-   API persistence
-   Refresh behavior
-   Error display
-   Navigation preservation
### 24.5 AI evaluation

When AI functionality is implemented, create approximately 30--50
representative CEO requests.

Measure:

-   Tool selection accuracy
-   Argument validity
-   Factual accuracy
-   Action completion
-   Unauthorized action rate
-   Retrieval quality
-   Response latency
-   API cost

## 25. Implementation Phases

Phase 0: Inspection

Deliverables:

-   Repository inspection report
-   Dependency review
-   Schema compatibility review
-   Frontend integration assessment
-   Implementation plan

Exit condition: Existing implementation understood without modifying it.

Phase 1: Backend Foundation

Deliverables:

-   Fastify server
-   Prisma connection
-   Environment validation
-   Error handling
-   Health endpoints
-   PlanningCycle service
-   Task service
-   Audit logging
-   Initial tests
-   Backend README

Exit condition: Validated CRUD operations work against the intended
database. Development-only write routes bind to loopback; do not claim
they are authenticated or production-safe. Use a defined development
actor for audit records or keep writes disabled until an actor is
available.

Phase 2: Frontend Integration

Deliverables:

-   Planning-cycle API integration
-   Task API integration
-   Model-specific cycle and task forms/payload mapping
-   Persistent form submissions
-   API error handling
-   Loading and success states
-   Explicit handling of existing localStorage drafts

Exit condition: Saved records remain available after browser refresh,
API failures are visible, and local-only drafts are not confused with
server-backed records.

Phase 3: Business Modules

Deliverables:

-   Goals
-   Campaigns
-   Sales
-   Projects
-   Finance
-   Funding
-   KPI calculations
-   Dashboard aggregation

Exit condition: Business operations and calculations are validated.

Phase 4: AI Orchestrator

Deliverables:

-   AI provider integration
-   Conversation storage
-   Tool registry
-   Workflow executor
-   Approval handling
-   Tool execution logging

Exit condition: AI can retrieve records and perform approved actions
through backend services.

Phase 5: Microsoft Graph

Deliverables:

-   OAuth connection
-   Calendar integration
-   Microsoft To Do
-   Mail integration
-   OneDrive integration
-   External cache
-   Synchronization engine

Exit condition: External records can be retrieved and synchronized
reliably.

Phase 6: Retrieval and Memory

Deliverables:

-   Keyword search
-   Knowledge ingestion
-   Selective embeddings
-   Hybrid retrieval
-   RAG
-   Persistent memory

Exit condition: Answers are grounded in relevant authorized information.

Phase 7: Automation and Hardening

Deliverables:

-   Background jobs
-   KPI refresh
-   Reminders
-   Integration recovery
-   Security review
-   AI evaluation
-   Performance testing

Exit condition: Core workflows pass their acceptance tests.

## 26. Definition of Done

A backend feature is complete only when:

Code is implemented.

TypeScript checks pass.

Input validation works.

Business rules are enforced.

Database operations succeed.

Error cases are handled.

Required audit records are created.

Authorization requirements are satisfied, or the feature is explicitly
restricted to development.

Tests pass.

Documentation is updated.

For frontend-connected features:

The UI calls the correct endpoint.

Saved data persists after refresh.

Errors are displayed correctly.

Existing UI behavior is preserved.

For AI-connected features:

Tool arguments are validated.

Permissions are enforced.

Required approvals are obtained.

Execution results are verified.

Tool executions are logged.

Do not mark a feature complete solely because its files exist.

## 27. Mandatory Coding Assistant Instructions

Any AI coding assistant working on CXOA must follow these rules.

Rule 1: Read before editing

Inspect relevant files before modifying them.

Rule 2: Preserve existing work

Do not overwrite working frontend, Prisma, or database components.

Rule 3: Respect the existing schema

Use the 30-model Prisma baseline.

Do not recreate the database or run destructive migrations.

Rule 4: Verify actual dependencies

Check installed packages before installing additional dependencies.

Rule 5: Build incrementally

Complete and verify one vertical slice before expanding.

Rule 6: Separate responsibilities

Keep API routing, business logic, database access, and AI orchestration
distinct.

Rule 7: Reuse business services

Do not duplicate business rules across frontend endpoints and AI tools.

Rule 8: Never invent business rules

Flag unresolved requirements rather than silently implementing
assumptions.

Rule 9: Validate all inputs

Use Zod and database constraints appropriately.

Rule 10: Enforce permissions

Frontend visibility is not authorization.

Rule 11: Protect sensitive information

Never expose secrets, tokens, private journal content, or credentials.

Rule 12: Maintain auditability

Record consequential business changes and AI tool executions.

Rule 13: Avoid premature complexity

Do not introduce microservices, Kubernetes, distributed brokers, or
multiple AI agents without a demonstrated need.

Rule 14: Verify completion

Run appropriate checks and report actual results.

Rule 15: Document changes

After implementation, summarize:

-   Files created
-   Files modified
-   Dependencies added
-   Endpoints implemented
-   Tests executed
-   Tests passed or failed
-   Known limitations
-   Next recommended step

## 28. Outstanding Decisions

The following require clarification before their corresponding
implementation phases:

  Decision                                        Required before
  ----------------------------------------------- ------------------------------------
  Root/frontend/backend npm workspace strategy     Installing backend dependencies
  Planning-cycle and task form/payload mappings    Frontend API integration
  Application authentication and session design   Protected API access
  User roles and permissions                      Multi-user workflows
  Task completion and approval rules              Advanced task workflows
  KPI history model                               Historical analytics
  Campaign revenue attribution                    Campaign ROI calculations
  Opportunity-to-project mapping                  Cross-module sales reporting
  Financial source-of-truth rules                 Financial aggregation
  AI model identifier                             AI provider integration
  AI approval interface                           Consequential AI actions
  Microsoft Graph account compatibility           Microsoft integrations
  Sync freshness thresholds                       External-data retrieval
  Embedding model and dimensions                  Vector search
  Data retention policy                           Long-term content storage
  Database backup strategy                        Important persistent business data

Do not block Phase 1 because these later decisions remain open.

## 29. Immediate Implementation Instructions

The next coding assistant should:

Read `README.md`, `backend.md`, and this specification.

Inspect the actual repository.

Verify the existing Prisma schema and migration status.

Inspect installed dependencies.

Confirm the backend package/workspace strategy and Prisma Client
resolution before installing dependencies.

Create the backend/ folder.

Implement the Fastify application.

Configure the existing Prisma Client.

Implement health endpoints.

Implement PlanningCycle CRUD.

Implement Task CRUD.

Add Zod validation.

Add transactional audit logging.

Add appropriate tests.

Write `backend/README.md`.

Run TypeScript and API tests.

Verify database connectivity.

Report results and limitations.

Do not begin AI orchestration, Microsoft Graph integration, or database
redesign during this initial implementation.

## 30. Final Implementation Principle

CXOA must maintain a clear separation of responsibilities.

Frontend: Presents information and collects user input.

Backend API: Validates requests and enforces access.

Business services: Apply rules, calculations, and workflows.

Prisma: Provides controlled database access.

PostgreSQL: Stores authoritative business information.

AI orchestrator: Interprets requests and coordinates approved tools.

Retrieval system: Supplies relevant structured and unstructured
information.

Integration services: Communicate with authorized external providers.

Synchronization engine: Keeps external information current.

Governance: Preserves approvals, audit history, and execution
traceability.

The objective is not to build the most complex architecture.

The objective is to build a reliable, extensible, AI-powered CEO
operating system that actually works.

What this specification adds

Compared with your existing documents, this draft introduces:

Explicit API request and response conventions.

Validation and error-handling standards.

Frontend-to-database mapping requirements.

Transactional audit rules.

Security boundaries for the localhost prototype.

Testing requirements and acceptance criteria.

Clear instructions for AI coding assistants.

A definition of done for each implementation phase.

Important: This is a proposed specification, not a verified description
of implemented backend functionality. The actual Prisma schema and
frontend source remain authoritative wherever field names, enums, or
existing behavior differ.
