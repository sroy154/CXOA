# CXOA

CXOA is a CEO 90-day planning and operations portal prototype. It includes a React frontend, a Fastify/Prisma backend, and a PostgreSQL data model. Project, PlanningCycle, and Task workspaces use the API for persistence; other workspaces still have local browser drafts. Authentication is not implemented, and the Assistant screen is a placeholder rather than a live AI feature.

## What is in the schema

The Prisma schema in `prisma/schema.prisma` covers:

- Planning cycles, goals, priorities, tasks, and weekly reviews
- Accounts, projects, campaigns, leads, opportunities, and funding assessments
- Resources, financial records, KPIs, business decisions, and risks
- Conversations, messages, AI memory, knowledge documents and chunks
- External data synchronization, tool execution history, and audit logs
- Private executive journal entries

The schema uses shared enums for work status, priority, health, approval status, and record source. The initial database migration is in `prisma/migrations/`.

## Technology

- Node.js and npm
- React 19, TypeScript, and Vite 6 (`frontend/`)
- Fastify 5, TypeScript, and Zod 4 (`backend/`)
- Prisma ORM 7
- PostgreSQL
- Prisma's PostgreSQL driver adapter (`@prisma/adapter-pg`)

Prisma reads the schema path and database connection from `prisma7.config.ts`. The database URL is read from the `DATABASE_URL` environment variable via dotenv.

## Getting started

1. Install dependencies:

   ```sh
   npm install
   ```

2. Create a `.env` file in the project root and set the connection string for your PostgreSQL database:

   ```dotenv
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public"
   ```

   Keep credentials out of version control; `.env` is ignored by Git.

3. Check and format the Prisma schema, then generate the client:

   ```sh
   npx prisma validate
   npx prisma format
   npx prisma generate
   ```

4. To apply the checked-in migrations to the configured database:

   ```sh
   npx prisma migrate deploy
   ```

   Confirm that `DATABASE_URL` points to the intended database before applying migrations.

5. To smoke-test the database connection and count planning cycles:

   ```sh
   node test-db.cjs
   ```

The root package does not define project-specific scripts, and no seed-data command is configured.

## Frontend prototype

The frontend is a separate Vite project. From the repository root:

```sh
cd frontend
npm install
npm run dev
```

The sign-in screen is a visual prototype only; it does not authenticate users or send credentials. Project, PlanningCycle, and Task require the local backend and use PostgreSQL; other workspaces may still use local drafts. The Assistant screen is not connected to an AI service. To type-check and create a production build, run `npm run build` from `frontend/`. Backend API and test instructions are in `backend/README.md`.

## Project file explorer

```text
CXOA/
├── frontend/
│   ├── README.md                            Frontend-specific project notes
│   ├── index.html                           Vite document and application mount
│   ├── package.json                          Frontend dependencies and scripts
│   ├── package-lock.json                     Locked frontend dependencies
│   ├── tsconfig.json                         Strict TypeScript configuration
│   ├── vite.config.ts                        Vite and local API proxy configuration
│   └── src/
│       ├── app/
│       │   └── App.tsx                       Login entry and application shell
│       ├── components/
│       │   ├── PageHeading.tsx               Shared workspace heading/actions
│       │   ├── RecordDialog.tsx              Local draft create/edit dialog
│       │   ├── Sidebar.tsx                   Workspace navigation
│       │   └── Topbar.tsx                    Responsive application header
│       ├── data/
│       │   ├── draftStorage.ts               Browser local-storage access
│       │   └── modules.ts                    Workspace definitions and navigation
│       ├── pages/
│       │   ├── AssistantPage.tsx             Assistant placeholder
│       │   ├── DashboardPage.tsx              Command-center dashboard
│       │   ├── LoginPage.tsx                  Themed sign-in prototype
│       │   └── WorkspacePage.tsx              Reusable record-list workspace
│       ├── styles/
│       │   └── login.css                      Responsive sign-in page styles
│       ├── types/
│       │   └── workspace.ts                   Shared module and record types
│       ├── main.tsx                           React application bootstrap
│       └── styles.css                         Shared application theme
├── .agents/
│   └── skills/                              Local coding-assistant guidance
│       ├── prisma-cli/
│       │   ├── SKILL.md
│       │   └── references/
│       │       ├── agent-safety.md
│       │       ├── complete.md
│       │       ├── db-execute.md
│       │       ├── db-pull.md
│       │       ├── db-push.md
│       │       ├── db-seed.md
│       │       ├── debug.md
│       │       ├── dev.md
│       │       ├── format.md
│       │       ├── generate.md
│       │       ├── init.md
│       │       ├── mcp.md
│       │       ├── migrate-deploy.md
│       │       ├── migrate-dev.md
│       │       ├── migrate-diff.md
│       │       ├── migrate-reset.md
│       │       ├── migrate-resolve.md
│       │       ├── migrate-status.md
│       │       ├── studio.md
│       │       └── validate.md
│       ├── prisma-client-api/
│       │   ├── SKILL.md
│       │   └── references/
│       │       ├── client-methods.md
│       │       ├── constructor.md
│       │       ├── filters.md
│       │       ├── model-queries.md
│       │       ├── query-options.md
│       │       ├── raw-queries.md
│       │       ├── relations.md
│       │       └── transactions.md
│       ├── prisma-compute/
│       │   ├── SKILL.md
│       │   └── references/
│       │       ├── app-composer-setup.md
│       │       ├── app-framework-builds.md
│       │       ├── automation-create-prisma.md
│       │       ├── automation-rest-api.md
│       │       ├── cli-command-map.md
│       │       ├── debug-deploy-failures.md
│       │       ├── deploy-cli-and-ci.md
│       │       ├── deploy-existing-app.md
│       │       ├── deploy-on-push.md
│       │       ├── ops-services-and-config.md
│       │       └── runtime-requirements.md
│       ├── prisma-database-setup/
│       │   └── SKILL.md
│       ├── prisma-driver-adapter-implementation/
│       │   └── SKILL.md
│       ├── prisma-mongodb-upgrade/
│       │   ├── SKILL.md
│       │   └── references/
│       │       ├── client-api-mapping.md
│       │       ├── decision-stay-or-migrate.md
│       │       ├── migrations-mapping.md
│       │       ├── schema-contract-mapping.md
│       │       └── verify-cutover-checklist.md
│       ├── prisma-orm-setup/
│       │   ├── SKILL.md
│       │   └── references/
│       │       ├── v6-mongodb.md
│       │       ├── v7-client-setup.md
│       │       ├── v7-cockroachdb.md
│       │       ├── v7-mysql.md
│       │       ├── v7-postgresql.md
│       │       ├── v7-prisma-postgres.md
│       │       ├── v7-sqlite.md
│       │       └── v7-sqlserver.md
│       ├── prisma-postgres/
│       │   └── SKILL.md
│       ├── prisma-postgres-setup/
│       │   ├── SKILL.md
│       │   └── references/
│       │       ├── operations.md
│       │       ├── provisioning.md
│       │       └── vercel-marketplace.md
│       ├── prisma-postgres-upgrade/
│       │   ├── SKILL.md
│       │   └── references/
│       │       ├── adopt-schema-and-migrations.md
│       │       ├── client-api-mapping.md
│       │       └── verify-upgrade-checklist.md
│       └── prisma-upgrade-v7/
│           ├── SKILL.md
│           └── references/
│               ├── accelerate-users.md
│               ├── driver-adapters.md
│               ├── env-variables.md
│               ├── esm-support.md
│               ├── prisma-config.md
│               ├── removed-features.md
│               └── schema-changes.md
├── .claude/
│   └── skills/                              Junctions to the matching .agents/skills entries
├── .windsurf/
│   └── skills/                              Junctions to the matching .agents/skills entries
├── prisma/
│   ├── migrations/
│   │   ├── 20261215092554_init_ceo_portal/
│   │   │   └── migration.sql                Initial PostgreSQL schema migration
│   │   └── migration_lock.toml              Migration provider metadata
│   └── schema.prisma                        Models, relations, and enums
├── .env                                     Local database credentials; ignored by Git
├── .gitignore                               Git ignore rules
├── package.json                             Runtime and development dependencies
├── package-lock.json                        Locked npm dependency versions
├── prisma7.config.ts                        Prisma schema, migration, and DB URL config
├── README.md                                Project and setup documentation
├── skills-lock.json                         Assistant skill source and hash metadata
└── test-db.cjs                              PostgreSQL connection smoke test
```

`node_modules/` and `.git/` are omitted because they contain installed dependencies and Git internals, not application source. The `.claude/skills/` and `.windsurf/skills/` entries are platform-specific junctions to the shared skills under `.agents/skills/`.
## AI Architecture Progress (December 2026)

The first AI slice is a bounded, read-only Task assistant. It can query Tasks
by status, priority, owner, or due-date range; it exposes only an allowlisted
Task query and validates answers against returned records.

### Implemented

- Shared Task query service and a registry containing only the read-only
  `list_tasks` tool, with a 20-result cap and evidence fields.
- OpenAI Responses adapter and bounded orchestrator using `gpt-6-luna`;
  requests are stateless, limited to one tool call, use a 15-second timeout,
  and do not retry.
- Conversation and tool-execution persistence using existing Prisma models.
  Records older than the approved 30-day window are purged when the assistant
  persistence workflow runs. No schema or migration changes were needed.
- A protected Task-assistant API endpoint and frontend question flow with
  loading, empty-result, evidence, validation, and provider-error states.
- Backend typecheck passed and 44 backend tests passed, including dedicated
  database persistence/API tests. The frontend production build passed.

No live OpenAI request has been made; the model key must be configured locally
as `OPENAI_API_KEY` and must never be committed or pasted into chat. The
Playwright assistant workflow still needs a confirmed run.

### Next

1. Run the Playwright suite and resolve any assistant UI or browser integration
   failures.
2. With a locally configured key, perform a controlled end-to-end smoke test
   against the dedicated test database; verify sources, empty results,
   provider errors, and persisted conversation/tool records.
3. Review the API and UI behavior before treating the first AI vertical slice
   as complete. Keep authentication, authorization, Microsoft Graph, RAG,
   embeddings, and write-capable tools deferred.
