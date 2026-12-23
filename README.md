# Customer & Service Order Management: React + ASP.NET Core POC

A small full-stack proof of concept: manage customers and service orders behind a login.

```
React (Vite, TypeScript)  ──HTTP/JSON──▶  ASP.NET Core 10 Web API  ──EF Core──▶  SQLite
  :5173  (dev proxy /api)                  :5013  (cookie auth)                    servicedesk.db
```

| Layer | Tech |
|---|---|
| Frontend | React 19, TypeScript, Vite, React Router, Axios, Bootstrap 5 |
| Backend | ASP.NET Core 10, EF Core 10 (migrations), Swagger (Swashbuckle) |
| Database | SQLite file (`backend/ServiceDesk.Api/servicedesk.db`, created automatically) |
| Auth | ASP.NET Core cookie authentication (HttpOnly, SameSite=Lax) |

> The original brief named SQL Server; SQLite was chosen to keep the POC zero-setup. Moving to SQL Server/PostgreSQL
> means swapping the EF provider package, `UseSqlite(...)` in `Program.cs`, the connection string, and regenerating migrations.

## Prerequisites
- .NET SDK 10 (`global.json` pins 10.0.x)
- Node.js 20+ and npm

## Run it
Terminal 1: API (creates the database, applies migrations, seeds demo data on first start):
```powershell
cd backend/ServiceDesk.Api
dotnet run --launch-profile http
```
Swagger: http://localhost:5013/swagger

Terminal 2: frontend:
```powershell
cd frontend
npm install
npm run dev
```
Open http://localhost:5173 and sign in with the seeded demo user: **admin** / **Demo@12345**
(configured in `backend/ServiceDesk.Api/appsettings.Development.json` under `Seed`; development only, change it for any real use).

### Other commands
```powershell
cd frontend; npm test        # component/unit tests (Vitest + Testing Library)
cd frontend; npm run build   # type-check + production build
cd frontend; npm run lint
dotnet tool restore; dotnet ef migrations add <Name> --project backend/ServiceDesk.Api   # new migration
```

## Configuration
| Setting | Where | Purpose |
|---|---|---|
| `ConnectionStrings:Default` | `appsettings*.json` / user-secrets / env var | SQLite file path |
| `Cors:AllowedOrigins` | `appsettings*.json` | Origins allowed to call the API with cookies |
| `Seed:AdminUserName/AdminPassword/SampleData` | `appsettings.Development.json` | First-run demo data |
| `VITE_API_BASE_URL` | `frontend/.env.local` (template: `frontend/.env.example`) | Optional. API base URL; defaults to `/api` (Vite proxy) |

No secrets live in the frontend. In production, supply the connection string and seed password through environment variables or a secret store, never committed files.

## Architecture

### Backend (`backend/ServiceDesk.Api`)
- `Controllers/`: thin HTTP layer (routing, status codes).
- `Services/`: business rules (status transitions, duplicate checks, code generation) behind interfaces.
- `Data/`: `AppDbContext`, seeder; `Migrations/`: EF Core migrations.
- `Dtos/`: API contracts with DataAnnotations validation (entities are never exposed directly).
- `Infrastructure/`: `GlobalExceptionHandler` turns every error into RFC 7807 `ProblemDetails`.
- **Security:** a global `AuthorizeFilter` makes every endpoint require login unless marked `[AllowAnonymous]` (login, health). The API returns 401/403 instead of redirecting. Passwords are hashed with ASP.NET Core's `PasswordHasher`. Login failures use one generic message. EF Core parameterises all queries.

### Frontend (`frontend/src`)
```
app/          App (providers + route table)
components/   layout (Layout, ProtectedRoute), common (Alert, ConfirmDialog, Drawer, ThemeToggle, Icon, LoadingState, EmptyState, StatusBadge)
context/      AuthContext (who is signed in) and ThemeContext (light/dark): the only global state
hooks/        useFetch (loading / error / reload): the one custom hook
pages/        Login, Dashboard, Customers/*, ServiceOrders/*
services/     apiClient (Axios + 401 interceptor) and one service file per API area
types/        TypeScript models mirroring the API DTOs
utils/        error mapping, formatting
```

### Authentication flow
1. `POST /api/auth/login` validates credentials and the API sets an **HttpOnly** cookie `servicedesk.auth`. JavaScript can never read it, which removes token theft via XSS (the reason cookies were preferred over `localStorage` bearer tokens).
2. The browser sends the cookie automatically on every `/api` call (`withCredentials: true`). The Vite proxy keeps the SPA and API on one origin in development; CORS with credentials is also configured.
3. On page load the SPA calls `GET /api/auth/me`; 200 means signed in, 401 means show login.
4. Any later 401 triggers the Axios interceptor → `AuthProvider` clears the user → the route guard redirects to `/login` with a "session expired" notice. Sessions last 30 min, sliding.
5. `ProtectedRoute` is only UX; the **API enforces** authentication on every request.

CSRF note: the cookie is `SameSite=Lax` and the API only accepts JSON, which blocks the common cross-site attack paths. A production system should add anti-forgery tokens and `Secure` cookies (already forced outside Development).

## Domain rules
- Customer code `CUST-0001…` and order number `SO-00001…` are generated by the server.
- Customer emails are unique (409 on duplicate). A customer with orders cannot be deleted (409); mark inactive instead.
- Orders can only be created for active customers.
- Status workflow: `Pending → InProgress → Completed`; `InProgress → Pending` is allowed; `Completed` is final. Invalid moves return 409.
- Dashboard "open" = Pending + InProgress.

## Documents
- [API reference](docs/API.md)
- [React features used](frontend/README.md): every hook, pattern and routing feature, with where it lives
- [Manual test checklist](docs/MANUAL_TEST_CHECKLIST.md)
- [Demo script](docs/DEMO_SCRIPT.md)

## Known limitations / future improvements
- Single seeded user, no roles, registration, password reset, lockout or rate limiting.
- Lists are not paginated (fine for POC volumes); sorting is fixed.
- No anti-forgery tokens; no audit trail; no optimistic concurrency on edits.
- SQLite is single-writer and file based. Use SQL Server/PostgreSQL for real deployments.
- No backend automated tests; only a few frontend tests. No CI pipeline.
- Dates display in the browser's locale/time zone (API stores UTC).
