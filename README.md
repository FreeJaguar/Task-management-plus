# Task Management Plus (MVP Monolith)

A scalable MVP task management system built as a monolithic Next.js + Prisma application.

## Suggested Folder Architecture

```txt
app/
  (auth)/login/                 # Authentication UI
  (dashboard)/                  # Authenticated product pages
    dashboard/                  # KPI/overview
    projects/                   # Project management
    tasks/                      # Task management
    users/                      # Admin-only user management
    audit/                      # Admin/manager audit trail
  api/                          # Route handlers
components/                     # Reusable UI pieces
lib/                            # Auth, prisma client, permissions, validation, crypto
prisma/                         # Schema + seed scripts
generated/prisma/               # Prisma generated client (created by prisma:generate)
docs/                           # Architecture and phased delivery plan
```

## Roles and Permissions (RBAC)

- **Admin**: manage all users, projects, and tasks.
- **Manager**: create projects and create/assign tasks.
- **Employee**: view and update only assigned tasks.

See the centralized permission model in `lib/authorization.ts`.

## Feature-by-Feature Implementation Plan

1. **Foundation**: app shell, Prisma setup, auth utilities, validation.
2. **Auth + RBAC**: login/logout, middleware session check, role guards.
3. **Project Management**: manager/admin create and list projects.
4. **Task Management**: task creation, assignment, employee status updates.
5. **History and Auditability**: task history and centralized audit logs.
6. **UX Polish**: responsive layout, loading/empty states, form-level validation.

## Implemented Phases

### Phase 1 — Core Platform
- Next.js app shell and global responsive styles.
- Prisma schema with normalized entities (`User`, `Project`, `Task`, `TaskHistory`, `AuditLog`).
- Seed script for first admin user.

### Phase 2 — Authentication + RBAC
- Cookie-based signed session token.
- Login/logout API handlers.
- Middleware authentication checks and page-level authorization.

### Phase 3 — Projects + Tasks
- Project creation/listing for admin/manager.
- Task creation with required project, status, priority, assignee, due date.
- Employee-safe status updates for assigned tasks.

### Phase 4 — Admin and Observability
- Admin user management page and API.
- Dashboard metrics.
- Audit log page for manager/admin.

## Exact Local Setup (from clean clone)

1. **Create env file**
   ```bash
   cp .env.example .env
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Generate Prisma client**
   ```bash
   npm run prisma:generate
   ```

4. **Create and apply migration (local SQLite)**
   ```bash
   npm run prisma:migrate -- --name init
   ```

5. **Seed the initial admin account**
   ```bash
   npm run prisma:seed
   ```

6. **Build production bundle**
   ```bash
   npm run build
   ```

7. **Start local app**
   ```bash
   npm run dev
   ```

8. Open http://localhost:3000 and log in using:
   - email: value of `SEED_ADMIN_EMAIL` in `.env`
   - password: value of `SEED_ADMIN_PASSWORD` in `.env`

## Proxy / Registry note

If your environment blocks direct npmjs access (403), configure npm to use your organization-approved registry mirror before running install:

```bash
npm config set registry <your-internal-registry-url>
npm install
```

## Current default environment values

See `.env.example` for required variables.
