# MVP Architecture Notes

## Monolith-first design
This project intentionally uses one deployable unit:
- Next.js (UI + API routes)
- Prisma ORM (data layer)
- SQLite for local MVP persistence (can swap to PostgreSQL in production)

This keeps operational complexity low while preserving clean boundaries (`app`, `lib`, `prisma`).

## Domain model
- `User` with role (`ADMIN`, `MANAGER`, `EMPLOYEE`)
- `Project` with `createdBy`
- `Task` must belong to one `Project`
- `Task` includes `status`, `priority`, `assignee`, `dueDate`
- `TaskHistory` captures field-level changes
- `AuditLog` captures critical system events

## Security model
- Password hash via bcrypt.
- JWT signed with secret from environment.
- Session cookie: httpOnly, sameSite=lax, secure in production.
- Role enforcement in APIs and pages.
- Zod validation for all form payloads.

## Extensibility strategy
- Add more permissions by extending `lib/authorization.ts`.
- Add richer task history (diff objects) without breaking task model.
- Switch DB provider by changing `datasource` and running migrations.
- Introduce background jobs later without changing API contracts.
