# CXOA frontend

The frontend is a React 19, TypeScript, and Vite prototype for the CXOA CEO
90-day planning and operations portal. It provides the sign-in presentation
and operating workspaces; it is not connected to a production API or identity
provider.

## Run locally

From this directory:

```sh
npm install
npm run dev
```

Vite serves the frontend at `http://127.0.0.1:5173`. To type-check and create
a production build, run:

```sh
npm run build
```

## Current behavior

- The login screen is the initial view. Submitting the form only displays a
  message that authentication is not configured; credentials are not sent or
  stored by the application.
- **Continue to the UI preview** opens the command center and workspaces.
- Workspace navigation and search are interactive.
- PlanningCycle, Project, and Task workspaces use the local backend API and
  PostgreSQL.
- Other modules remain local drafts in browser `localStorage`.
- The assistant page is a placeholder. No AI actions, business metrics, or
  backend operations are simulated.

## Source layout

```text
e2e/
└── database-workspaces.spec.ts  Browser CRUD and error-state tests
playwright.config.ts             Dedicated-database E2E configuration
src/
├── app/
│   └── App.tsx                 Login entry, navigation state, and app shell
├── api/
│   └── cxoaApi.ts              Typed API client
├── components/
│   ├── PageHeading.tsx         Shared workspace heading and create action
│   ├── RecordDialog.tsx        Local draft create/edit form
│   ├── Sidebar.tsx             Workspace navigation
│   └── Topbar.tsx              Responsive application header
├── data/
│   ├── draftStorage.ts         Browser local-storage helpers
│   └── modules.ts              Workspace definitions and navigation groups
├── pages/
│   ├── AssistantPage.tsx       Assistant placeholder
│   ├── DashboardPage.tsx       Command center
│   ├── LoginPage.tsx           Themed sign-in prototype
│   └── WorkspacePage.tsx       Reusable searchable record list
├── styles/
│   └── login.css               Responsive login-page styles
├── types/
│   └── workspace.ts            Shared workspace and record types
├── main.tsx                    React bootstrap
└── styles.css                  Shared theme and workspace styling
```

## Backend integration and browser tests

`vite.config.ts` proxies `/api` requests to the local Fastify server at
`http://127.0.0.1:3000`. PlanningCycle, Project, and Task workspaces currently
use this API; other modules remain local drafts.

Browser tests run both the backend and Vite against the dedicated PostgreSQL
database named `cxoa_test`. They refuse to start unless `.env.test` points to
that database and a root `.env` contains `DEV_API_TOKEN`.

From the repository root, create the test database configuration and apply the
checked-in migration if needed:

```powershell
node tools/create-test-db.cjs
$line = Get-Content .\.env.test | Select-Object -First 1
$env:DATABASE_URL = $line.Substring($line.IndexOf("=") + 1)
npx.cmd prisma migrate deploy --config .\prisma7.config.ts
```

Install the browser once and run the suite from `frontend/`:

```powershell
npx.cmd playwright install chromium
npm.cmd run test:e2e
```

The test suite starts and stops its own backend and frontend servers. It does
not reuse a running server or target `ceo_portal`.

The development bearer token and Vite proxy are local-development conveniences,
not production authentication. Authentication, authorization, audit access
controls, KPI calculations, and AI actions must be addressed before using this
prototype with real business data.
