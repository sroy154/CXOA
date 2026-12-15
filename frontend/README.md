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
- Workspace navigation, search, and local draft create/edit flows are
  interactive.
- Draft records are stored in browser `localStorage`, not PostgreSQL.
- The assistant page is a placeholder. No AI actions, business metrics, or
  backend operations are simulated.

## Source layout

```text
src/
├── app/
│   └── App.tsx                 Login entry, navigation state, and app shell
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

## Backend integration

`vite.config.ts` proxies `/api` requests to `http://127.0.0.1:3000`, but this
repository does not currently provide that API server. Replace local draft
storage with typed API clients when backend routes and validation are ready.
Authentication, authorization, audit logging, KPI calculations, and AI actions
must be implemented by the backend before this prototype is used with real
business data.
