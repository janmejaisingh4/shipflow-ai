# ShipFlow AI

Multi-tenant product delivery workspace built on the original TurboRepo/tRPC architecture.

## Phase 1

- Better Auth with email/password, GitHub and Google providers
- PostgreSQL + Prisma multi-tenant data model
- Organizations, memberships, workspaces, and projects
- Type-safe tRPC routers and tenant/role middleware
- Responsive Next.js dashboard with dark mode and loading/empty states

## Local setup

1. Copy `.env.example` to `.env` and set secrets.
2. Start PostgreSQL with `docker compose up -d`.
3. Install dependencies with `pnpm install`.
4. Run `pnpm db:generate`, `pnpm db:migrate`, and `pnpm --filter @repo/db db:seed`.
5. Run `pnpm dev`. The web app is at `http://localhost:3000`; tRPC is at `http://localhost:8000/trpc`.

All application data operations use tRPC. Better Auth owns its required `/api/auth/*` protocol handler.

## Environment

See `.env.example` for `DATABASE_URL`, `BETTER_AUTH_SECRET`, OAuth credentials, app URL, and tRPC URL.
