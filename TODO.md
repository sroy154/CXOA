# CXOA Future Development Roadmap

Completed baseline: PostgreSQL and Prisma setup; Project and PlanningCycle CRUD;
frontend integration for both; backend validation/error handling; initial
dedicated-database integration tests.

Work top to bottom. Preserve current CRUD behavior and avoid schema changes
unless a verified requirement makes them necessary.

## Priority 1 - Close Remaining Application Gaps

### 1.1 Task frontend integration

- [x] Inspect Task API contracts and current task UI fields.
- [x] Map frontend task fields to the Prisma `Task` model and exact enum values.
- [x] Connect Task list, create, update, and delete to the backend.
- [x] Show loading, empty, success, and API error states.
- [x] Verify records persist after reload and are not silently stored as local drafts.
- [x] Verify Task create/read/update/delete in a live browser against `cxoa_test`.
- [x] Add repeatable automated browser integration tests in Priority 1.2.

**Exit criteria:** Task workflows use PostgreSQL end to end; existing Project and
PlanningCycle flows continue to pass.

### 1.2 Browser-level testing strategy

- [x] Select the smallest suitable browser test approach compatible with the
  current frontend tooling.
- [x] Add browser tests for Project and PlanningCycle create, list, update, and
  delete workflows.
- [x] Add browser tests for empty states, validation errors, server errors, and
  successful feedback.
- [x] Ensure test setup uses the dedicated test database and never targets
  `ceo_portal`.
- [x] Document the repeatable local browser-test command.

**Exit criteria:** Critical frontend-to-API workflows are repeatably verified in
a real browser.

### 1.3 Database recovery testing

- [x] Add controlled tests for connection refused, timeout, temporary outage,
  and recovery after the database becomes available.
- [x] Confirm temporary Prisma connectivity errors return HTTP 503 with a
  sanitized response.
- [x] Confirm validation, not-found, and conflict errors retain their correct
  status codes.
- [x] Confirm the server remains available after a transient database failure.

**Exit criteria:** Outage and recovery behavior is tested without interrupting
the development database or exposing internal error details.

### 1.4 Multi-user concurrency requirements

- [x] Defer concurrent editing for the current single-user, localhost
  prototype; no multi-user product requirement is established.
- [x] Document the current behavior: PATCH has no concurrency precondition, so
  overlapping writes are last-write-wins; audit snapshots can also be stale
  when edits race.
- [x] If multi-user editing becomes required, first evaluate an `updatedAt`
  precondition: clients send the timestamp they read, and the backend updates
  only when the stored timestamp still matches, returning 409 for stale edits.
  Test timestamp precision; use a monotonic version field only if `updatedAt`
  cannot reliably distinguish successive writes.
- [x] Make no schema change now; require an approved multi-user requirement
  before implementing concurrency control.

**Exit criteria:** Met for the current prototype: multi-user concurrency is
explicitly deferred and the smallest compatible future approach is documented.

## Priority 2 - Prepare the Existing AI Architecture for Implementation

The AI architecture is already documented in [backend.md](./backend.md),
including one modular orchestrator, bounded workflows, reusable tools, hybrid
SQL/keyword/vector retrieval, document ingestion, source references, and
security/approval requirements. Do not repeat architecture discovery or claim
these designs are implemented.

- [x] Reconcile the current application status with the phases and architecture
  already described in `backend.md`.
- [x] Update only outdated or contradictory architecture statements; preserve
  settled decisions.
- [x] Turn the existing roadmap into small implementation tickets with
  acceptance tests and dependencies.
- [x] Keep unresolved decisions listed in `backend.md` open until their
  implementation phase is near.
- [x] Keep provider, embedding, vector-storage, and schema choices open until
  evidence from a first vertical slice justifies selecting them.
- [x] Add no AI/RAG code or dependencies as part of this planning task.

**Exit criteria:** The existing architecture is reconciled with current code,
and the next AI implementation slice is concrete and testable.

## Priority 3 - Implement AI in Small, Verified Slices

Begin only after Priority 1 application gaps are closed and the existing design
has been reconciled.

The first slice should be read-only and use structured PostgreSQL data. A
candidate is a Task question filtered by status and/or due date; confirm its
input/output contract before implementation. Do not start Graph, RAG, memory,
or write-capable tools in this slice.

### AI-1: Defining the first structured question contract

- [x] Set the first use case to read-only Task lookup by status, priority,
  owner, and/or due-date range. Do not imply per-user scoping: authentication
  and user identity are not implemented.
- [x] Limit retrieved fields to Task ID, title, owner, status, priority, and
  due date. Exclude descriptions, evidence, and related records from this first
  slice.
- [x] Define a user request as a trimmed question of 1-1000 characters. Tool
  arguments are strict: optional `status` (`DRAFT`, `PLANNED`, `ACTIVE`,
  `IN_PROGRESS`, `BLOCKED`, `COMPLETED`, `CANCELLED`), `priority` (`LOW`,
  `MEDIUM`, `HIGH`, `CRITICAL`), exact trimmed `owner`, and inclusive ISO
  `dueAfter`/`dueBefore` dates. Require at least one filter; reject an inverted
  date range.
- [x] Fix the result cap at 20, not model-controlled. Return deterministic
  ordering by due date ascending, null due dates last, then ID ascending.
- [x] Define the response as `answered`, `no_results`, or
  `clarification_required`, with an answer and zero or more source references
  containing Task ID, title, and the fields cited. Include `totalMatched` and
  `truncated` so a capped result is never presented as complete. No-result
  responses have no sources; citations must come only from returned rows.
- [x] Add contract examples: matching tasks, no matches, invalid enum/date,
  missing filters, inverted date range, ambiguous/out-of-scope question, and
  more than 20 matches.

**Acceptance:** The use case, allowed fields/filters, bounds, response shape,
and edge cases are defined and approved. Provider/model and secret-handling
decisions remain open until implementation begins.
**Depends on:** Priority 2.

### AI-2: Building the shared read-only Task query

- [x] Extract/reuse a typed backend query service so the HTTP API and AI tool
  share filters and business rules rather than duplicating SQL.
- [x] Restrict the AI query to explicitly approved Task fields and filters.

**Acceptance:** Unit/API tests cover filters, invalid input, ordering, limits,
and empty results; existing Task API/browser tests remain green; database
checks use `cxoa_test`. Backend typecheck passes and all 28 backend tests pass,
including the dedicated-database query coverage.
**Depends on:** AI-1.

### AI-3: Adding a validated read-only tool registry

- [x] Register only the approved Task query tool; reject unknown tool names.
- [x] Validate model-provided arguments with Zod and enforce a fixed result and
  execution bound.
- [x] Keep the tool incapable of create/update/delete or arbitrary model access.

**Acceptance:** Tests prove valid calls work and malformed input, unknown
tools, excess results, and attempted writes are rejected without database
mutation. Typecheck passes and all 28 backend tests pass, including dedicated
database tests of filtering, projection, ordering, and result truncation.
**Depends on:** AI-1, AI-2.

### AI-4: Implementing the bounded orchestrator and provider adapter

- [x] Select OpenAI as the first provider; keep credentials in the ignored
  root `.env` or process environment under `OPENAI_API_KEY`, never in code,
  logs, or chat.
- [x] Select `gpt-6-luna` for the first slice; use the OpenAI Responses API
  for function calling and structured answer output.
- [x] Implement the single modular orchestrator using a narrow provider
  adapter; leave it unconnected to HTTP routes until persistence/API behavior
  is ready.
- [x] Set and test a 15-second request timeout, zero retries, stateless
  requests, and a maximum of one tool call.
- [x] Require answers to be based on tool results, validate citations against
  returned rows, and handle clarification, empty results, malformed outputs,
  and provider failures.

**Acceptance:** Model choice and bounds are recorded; mock-provider tests cover
tool selection and strict schemas, valid/invalid arguments, no results,
provider failures, call limits, malformed/missing/duplicate/fabricated
citations, and secret sanitization. Backend typecheck passed and all 38 tests
passed when this ticket was completed. No live OpenAI request has been made;
the API key is not required at startup and must be configured locally before
enabling provider calls.
**Depends on:** AI-1, AI-3.

### AI-5: Persisting conversations and tool execution records

- [x] Verify that existing `Conversation`, `Message`, and `ToolExecution`
  fields support the first slice; no schema or migration change was needed.
- [x] Persist user/assistant messages and tool outcomes using existing models.
- [x] Apply the approved 30-day retention policy by pruning expired records
  when the assistant persistence workflow runs.
- [x] Persist only approved query filters and the assistant-facing Task
  projection; redact the configured provider key from stored text/results.

**Acceptance:** Dedicated-database tests verify successful and failed calls
are recorded consistently, expired data is pruned, sensitive credentials are
excluded, and a failed tool cannot appear successful. Typecheck passes and the
full backend suite passes (41 tests, 0 failures). No live provider request was
made.
**Depends on:** AI-4; schema change requires a demonstrated gap.

### AI-6: Connecting the Assistant workspace

- [ ] Replace the placeholder with the API-backed question flow while
  preserving the current visual design.
- [ ] Show loading, empty/no-evidence, success-with-sources, and API error
  states; do not fall back to localStorage or invent answers.

**Acceptance:** Playwright tests exercise a grounded answer with source links,
no matching data, validation errors, and backend/provider failure.
**Depends on:** AI-4; AI-5 if persistence is part of the approved first-slice
contract.

### AI-7: Verifying the first AI vertical slice

- [ ] Add a small fixed evaluation set for the selected Task questions.
- [ ] Verify citations point to retrieved records and unsupported claims are
  not presented as facts.
- [ ] Document provider, model, limitations, measured behavior, and test
  results separately from future proposals.

**Acceptance:** Backend, dedicated-database, mocked-provider, browser, and
grounding checks pass; no write tool, RAG, or Graph capability is claimed.
**Depends on:** AI-2 through AI-6.

### Later AI work: retrieval, write tools, and automation (gated)

- [ ] Identify an authorized, available document source before planning
  ingestion or RAG implementation.
- [ ] Measure PostgreSQL full-text/keyword retrieval before selecting
  embeddings, dimensions, or `pgvector`.
- [ ] Require real authentication, authorization, approval UX, and auditable
  execution before proposing any write-capable AI tool.
- [ ] Defer memory and background jobs until a verified workflow requires
  them and retention/operational behavior is defined.

**Acceptance:** Each later capability has a verified data source, explicit
permission and retention rules, a measurable need, and focused tests before
dependencies or schema changes are introduced.

**Exit criteria:** Each AI capability is a tested vertical slice using approved
architecture, and no proposed feature is described as live.

## Intentionally Deferred

- Microsoft Entra ID and production authentication/authorization
- Microsoft Graph tools and dependencies
- Full RAG implementation, embeddings, and vector database installation
- Production hosting and infrastructure
