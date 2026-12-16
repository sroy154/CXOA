# CXOA backend (localhost development)

This is a working-code **backend foundation**, not a completed AI/Graph implementation. It does **not** modify the existing Prisma schema, migrations, frontend, or database. It requires the real repository's root `prisma/schema.prisma`, generated `@prisma/client`, and installed `@prisma/adapter-pg`.

## Install into your repository
1. Extract the `backend/` folder into `C:\I-02\CXOA\backend`.
2. From the **repository root** run `npm.cmd install` (if dependencies are missing), then `npx.cmd prisma generate --config .\prisma7.config.ts`. Do not run `migrate reset` or create a new migration.
3. From `backend/` run `npm.cmd install`.
4. Keep your existing `DATABASE_URL` in the root `.env`. Generate a random token in PowerShell: `[Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))`. Add `DEV_API_TOKEN=<generated token>` to the root `.env`. Do not commit it.
5. Run `npm.cmd run check`, `npm.cmd test`, then `npm.cmd run dev` from `backend/`.
6. Check `http://127.0.0.1:3000/api/v1/health` and `/api/v1/health/db`.

## API
All business endpoints require `Authorization: Bearer <DEV_API_TOKEN>`; health endpoints do not.
- `GET /api/v1/models`: available model fields and write support.
- `GET /api/v1/cycles`, `GET /api/v1/cycles/:id`, `POST /api/v1/cycles`, `PATCH /api/v1/cycles/:id`.
- Same for `/api/v1/tasks`.
- `GET /api/v1/records/:model`, `GET /api/v1/records/:model/:id`, `POST /api/v1/records/:model`, `PATCH /api/v1/records/:model/:id` for permitted models.
- Pagination `limit=20&offset=0`, max 100. Generic endpoints deliberately omit filtering, deletion and nested relational writes.
- Write payload fields are validated against the *actual generated Prisma schema*. Dates must be ISO dates or ISO timestamps. Foreign-key fields are validated by the database.
- Business writes and audit records share a transaction; if audit schema is incompatible, writes fail closed.

## Important limitations
- **Unverified against your actual database/schema**: only the architecture markdown files were supplied, not `prisma/schema.prisma` or the repository ZIP. Run the checks before relying on it. Prisma model metadata is read at runtime, so no database fields are invented.
- Root Prisma packages must be installed and generated. Backend imports them through Node module resolution from the parent repository.
- A development bearer token and loopback binding are **not production authentication or authorization**. Single-user localhost use only; do not deploy.
- No frontend modifications; its visual login and localStorage drafts are not API persistence.
- The bounded Task orchestrator and OpenAI adapter are implemented and mock-tested, but are not connected to an HTTP route or UI; no live AI model call has been made. Graph OAuth, synchronization, RAG, KPI formulas, workflow approvals, background jobs, and business-specific advanced rules are not implemented.
- Generic CRUD intentionally blocks sensitive and governance models, and restricts finance, KPI, funding assessments and decisions to read-only.
- Existing AuditLog may use a different actor enum or field naming; verify schema compatibility before the first write. No automatic schema changes are made.
- Run integration tests only against a dedicated test database. The included unit tests do not write to the database.

## Example PowerShell request
`$headers = @{ Authorization = "Bearer $env:DEV_API_TOKEN" }`
`Invoke-RestMethod http://127.0.0.1:3000/api/v1/models -Headers $headers`

## Verification status
- Backend dependencies are installed.
- Prisma 7.10.1 client is generated from `prisma/schema.prisma`.
- `prisma migrate status` reports the existing `ceo_portal` database schema is up to date.
- `npm.cmd run check` passes.
- `npm.cmd test` passes 41 unit and dedicated-database API tests.
- Task filtering is shared through a typed query service; the assistant-facing
  query validates a strict filter allowlist, selects only approved fields,
  caps results at 20, and reports total/truncation metadata.
- A provider-neutral registry exposes only the validated read-only Task query.
  The OpenAI adapter and bounded orchestrator are mock-tested, but not exposed
  through an endpoint; no live API request has been made.
- The persistence service stores user/assistant messages and sanitized tool
  outcomes in the existing models. It prunes records older than 30 days when
  the assistant persistence workflow runs; dedicated-database tests cover
  success, failure, secret exclusion, and retention.
- Outage simulations cover connection refusal, server/operation/pool timeouts,
  nested adapter connection resets, sanitized 503 responses, and recovery.
- The test suite uses no destructive database operations.
- Database-write integration tests use the dedicated `cxoa_test` PostgreSQL database.
- From the repository root, `node tools/create-test-db.cjs` creates `cxoa_test` if it does not exist and writes `.env.test`.
- Apply migrations with the test URL:
  ```powershell
  $line = Get-Content .\.env.test | Select-Object -First 1
  $env:DATABASE_URL = $line.Substring($line.IndexOf("=") + 1)
  npx.cmd prisma migrate deploy --config .\prisma7.config.ts
  ```
- Then run `npm.cmd test` from `backend/`. Integration tests load `../.env.test`.

## Next work
Continue with the prioritized roadmap in the repository `TODO.md`. Multi-user
concurrency is deferred for the single-user localhost prototype. If a
multi-user requirement emerges, evaluate the `updatedAt` precondition described
in `TODO.md` before considering a schema change.
