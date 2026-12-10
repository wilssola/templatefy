# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

**Primary Development:**
- `bun run dev` - Starts Docker services and all workspaces in development mode
- `bun run docker:dev` - Only starts Docker Compose services (PostgreSQL, Redis)

**Build & Deploy:**
- `bun run build` - Builds all workspaces in dependency order (client → admin → server)
- `bun run build:copy` - Copies server build to `./dist` for deployment

**Code Quality (uses Biome):**
- `bun run format` / `bun run format:write` - Format code
- `bun run lint` / `bun run lint:write` - Lint code
- `bun run check` / `bun run check:write` - Check code quality
- `bun run fix` / `bun run fix:unsafe` - Fix code issues

**Database (from server workspace):**
- `bun run db:generate` - Generate Drizzle migrations
- `bun run db:migrate` - Run migrations
- `bun run db:push` - Push schema to development database
- `bun run db:studio` - Open Drizzle Studio
- `bun run auth:generate` - Generate Better Auth schema

## Architecture Overview

**Monorepo Structure:**
- **server/**: Elysia.js API backend with PostgreSQL + Drizzle ORM
- **client/**: React SPA for end users (builds to `server/public/`)
- **admin/**: React admin dashboard (builds to `server/public/admin/`)
- **shared/**: Type-safe components, hooks, and API client shared across frontends

**Key Architectural Patterns:**

1. **Type-safe API Communication**: Uses Eden Treaty client in `shared/src/lib/app.ts` for fully typed API calls from frontends to Elysia backend

2. **Authentication**: Better Auth with plugins (admin, 2FA, email OTP, organizations) configured in `server/src/services/auth/index.ts`. Frontend auth clients in `shared/src/lib/auth.ts`. Protect routes with the `AuthService` macros from `server/src/services/auth/service.ts`: `{ auth: true }` requires a session, `{ admin: true }` requires the admin role. `AUTH_SECRET` is mandatory in production (`services/auth/secret.ts`)

3. **Database**: Drizzle ORM with PostgreSQL, schemas in `server/src/db/schemas/`, auto-migration on server start

4. **Build Pipeline**: Turbo-managed builds with dependency chain: client builds first, then admin (depends on client), then server (includes both frontends as static assets)

5. **Workspace Dependencies**:
   - Client/Admin import from `@templatefy/shared` for UI components and API client
   - Shared imports types from `@templatefy/server` for Eden Treaty
   - Server serves built frontends as static files

**Server Structure:**
- `src/app.ts` - Main Elysia app with middleware (logging, server timing). Input is not sanitized: Drizzle parameterizes queries and React escapes on render
- `src/routes/` - API route definitions
- `src/controllers/` - Route handlers
- `src/services/` - Business logic (auth, email, storage)
- `src/db/` - Database connection and schemas
- `src/jobs/` - Background job definitions

**Frontend Patterns:**
- React 19 with TypeScript
- React Router 7 for routing
- Tailwind CSS + Radix UI components (in shared/)
- React Hook Form for forms
- i18next for internationalization (client only)

## Important Notes

- All workspaces use Bun as runtime and package manager
- Biome handles all code formatting/linting (replaces ESLint/Prettier)
- Docker Compose provides PostgreSQL and Redis for development
- Server auto-runs migrations on startup; the build copies `server/drizzle/` to `dist/drizzle/` next to the binary (override with `MIGRATIONS_DIR`)
- Tests use `bun test` (`*.test.ts` next to the code, run with `bun run test` in `server/`) and run as part of `bun run ci`
- Build artifacts are copied into server/public/ for unified deployment
- Environment variables configured per workspace
- Better Auth provides comprehensive authentication with multiple plugins