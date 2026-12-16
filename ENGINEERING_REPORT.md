# CXOA Engineering Report

## Completed Backend Operations

- Added DELETE support for PlanningCycle and Project through the alias and
  generic routes.
- Added complete `/api/v1/projects` create, list, retrieve, update and delete routes.
- PlanningCycle create, list, retrieve, update and delete routes are available.
- Delete operations use transactions and create audit entries.
- Invalid UUID IDs receive validation errors.
- Prisma temporary connectivity errors map to HTTP 503.
- Added a shared Task query service and an assistant-facing, read-only Task
  projection with strict filters, a 20-record cap, and truncation metadata.
  Added a provider-neutral registry exposing only that read-only tool, plus a
  bounded orchestrator and OpenAI Responses adapter using `gpt-6-luna`.
  The provider/orchestrator are mock-tested but not connected to an API route;
  no live provider request has been made.
- Added persistence through the existing Conversation, Message, and
  ToolExecution models. Successful and failed Task tool calls are recorded
  separately; old records are pruned on assistant use after the approved
  30-day retention window. No Prisma schema or migration change was needed.

## Frontend Integration

- Project and 90-day cycle workspaces use PostgreSQL through the backend API.
- Task workspace now uses PostgreSQL through the backend API.
- Browser localStorage remains only for modules that are not yet API-integrated.
- Added loading, API error and success feedback states.
- Added create, read, update and delete operations for Project, PlanningCycle,
  and Task.
- Added cycle start-date and end-date fields.
- Added Vite proxy forwarding for the local development bearer token.

## Database and Concurrency

- No Prisma schema or migration changes were made.
- The prototype is single-user/localhost; concurrent editing is explicitly
  deferred because no multi-user requirement is established.
- PATCH does not check a concurrency token. If overlapping edits occur, the
  later write can overwrite earlier values; audit snapshots may be stale too.
- If multi-user editing becomes a requirement, evaluate an `updatedAt`
  precondition with a conditional update and HTTP 409 for stale writes. Verify
  timestamp precision first; use a monotonic version field only if needed.

## Tests Executed

- Backend TypeScript check: passed.
- Backend tests: 41 passed, 0 failed, including mocked orchestrator/provider
  coverage and dedicated-database persistence/retention tests. No live OpenAI
  request was made.
- Frontend production build: passed.
- Playwright browser suite: 4 passed, 0 failed.
- Controlled database outage tests return sanitized 503 responses and verify
  recovery without taking down the application.
- Live Vite-proxy CRUD smoke test against `cxoa_test`: passed.
- Browser Task create, reload/read, update and delete workflow against
  `cxoa_test`: passed.
- Live proxy smoke coverage included PlanningCycle and Project create, update,
  delete and list operations.

## Remaining Issues

- The development bearer token is not authentication or authorization.
- Multi-user optimistic concurrency is not implemented (intentionally deferred
  for the single-user prototype).
- Other business modules remain localStorage-backed.

## Intentionally Deferred

- Microsoft Entra ID and external authentication
- Role-based authorization
- Microsoft Graph tools
- AI HTTP/UI integration
- Production infrastructure
