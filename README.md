# Urodin Tech Systems — Corporate Website

**Innovating Tomorrow. Empowering Business Today.**

The official corporate website and content-management platform for Urodin Tech Systems (UTS).

## Project Status

- Current stage: Public website implemented and owner-approved; engineering hardening milestone implemented on the `engineering/hardening-milestone` branch (not yet merged).
- Project Plan: Version 1.1 — Approved.
- SRS & Technical Architecture: Version 1.0 — Approved.
- Implementation: Next.js/Payload application with the public website (home, services, products, projects, about, insights, contact), CMS content collections, five-role server-side access control, a four-state editorial workflow, CMS-managed navigation, database-backed enquiries and rate limiting, and S3-compatible media storage. Seed content with `pnpm payload run scripts/seed-content.ts`.

This repository is a work in progress. It is not deployed, and the site keeps its `noindex` launch gate until production hosting is confirmed (DL-007).

## What Is Implemented and Verified

Verified locally on 2026-12-13 (see `docs/verification-2026-12-13-hardening.md` for the full evidence record):

- **Public website** — owner-approved design and copy; production build passes and `/`, `/services`, `/products`, `/projects`, `/contact` return HTTP 200 from a production server.
- **CMS access control** — five roles (Super Administrator, Administrator, Editor, Author, Enquiry Manager) enforced server-side on every collection, plus role-assignment guards, last-super-admin protection and self-deletion refusal. Above the roles sits one permanent **Organisation Owner** (the `isOrganisationOwner` designation stamped by `pnpm create:admin` provisioning): that single protected account can never be deleted, suspended, demoted or modified by any other administrator, while additional Super Administrators are revocable delegates the Owner controls. Verified over real HTTP (REST and GraphQL) with issued JWTs, including a genuine stale-session test: a token issued before suspension stops working once the account is suspended.
- **Editorial workflow** — Draft → In Review → Published → Archived. Authors submit/withdraw only; Editors publish only from In Review; Super Administrators may fast-track; Administrators have no publication authority.
- **CMS-driven navigation** — the Navigation collection (seeded from the approved items) drives the public header/footer, with ordering, visibility, one dropdown level, destination validation (unsafe URL schemes rejected), cycle/self-parent prevention, and a fallback to the approved static items if CMS data is unavailable.
- **Enquiry protection (BR-10)** — database-backed fixed-window rate limiting (no Redis) on the contact form, the public Enquiries REST endpoint and CMS login. The Enquiries hook counts every genuine HTTP create exactly once; no client-supplied header can exempt a request (a former forgeable exemption marker was removed after audit and is regression-tested). Keys are hashed — no raw email addresses or IPs stored — and callers must prefix key material with the bucket identity. Forwarded client-IP headers are honoured only with `RATE_LIMIT_TRUST_PROXY_HEADERS=true` behind a known trusted proxy (see `docs/development-setup.md`); otherwise all clients share one `direct` bucket. The limiter is find-then-update and is not fully atomic under high concurrency. Verified by unit (6 rate-limit tests), integration (6) and HTTP burst/E2E (4) tests. Cloudflare Turnstile is deferred until owner Cloudflare credentials are supplied.
- **Deployment path** — production migrations applied cleanly to an empty PostgreSQL database (exit 0, all migrations, 20 tables); first Super Administrator provisioning via `pnpm create:admin` verified including weak-password, duplicate and second-provisioning refusals. Production config does not use schema push.

## Security and Access Control

Authorisation is enforced server-side in Payload collection/field access and hooks — hiding admin UI controls is never treated as authorisation. Suspended accounts (`isActive=false`) are refused at login and their already-issued sessions are revoked by session checks on every protected operation. There is no public administrator registration: the first Super Administrator is created by an operator running `pnpm create:admin` with credentials supplied only through the shell environment. Full details: `docs/access-control.md`.

## Testing and CI

- Unit tests (Vitest), integration tests against PostgreSQL (including S3 media tests against MinIO), HTTP authorization tests against a running production server, and Playwright end-to-end tests (smoke + rate-limit bursts).
- GitHub Actions (`.github/workflows/ci.yml`) runs typecheck, lint, format check, unit and integration tests with Postgres and MinIO services, a production build, an explicit HTTP authorization step that starts the production server, and Playwright against the built app. Checks run on `main`, `feature/**` and `engineering/**` pushes and on pull requests to `main`. No deployment automation exists.
- The CMS administration interface is at `/admin` locally and at `/admin` on the deployed domain. Full CMS login acceptance testing is scheduled for the pre-deployment stage.

## Purpose

The platform will establish a credible UTS digital presence, communicate approved company capabilities, present services and proprietary products, support business development, and provide a protected CMS for authorised administrators.

## Approved Technology Direction

- Next.js App Router
- React and TypeScript
- Payload CMS
- PostgreSQL with Payload PostgreSQL adapter / Drizzle
- Tailwind CSS
- Payload Lexical
- Zod
- Next.js Server Actions and Route Handlers
- Sharp
- Vitest and Playwright
- ESLint and Prettier
- pnpm
- GitHub Actions
- Containerised deployment

Exact dependency versions are pinned in `package.json` and `pnpm-lock.yaml`. The version policy is recorded in `docs/decisions/0004-development-environment-and-tooling.md`.

## Initial Release Scope

- Public corporate website and responsive navigation.
- About, services, products, innovation, projects, partnerships, insights and contact sections.
- Business enquiry forms and enquiry administration.
- Approved downloadable corporate documents.
- Payload CMS administration and role-based access.
- Controlled content review and publication.
- CMS-managed navigation and media.
- SEO metadata, sitemap and robots controls.
- Testing, CI/CD, deployment and operational documentation.

Customer portals, public registration, payments, e-commerce, subscription billing, full CRM/helpdesk, native applications and automated hosting provisioning are outside the initial release unless separately approved.

## Repository Structure

- `src/` — Application source (public site, Payload configuration, collections, shared libraries).
- `tests/` — Unit, integration and end-to-end tests.
- `scripts/` — Controlled operational scripts (for example administrator creation).
- `docs/` — Project documentation, setup guide and architecture decisions.
- `docs/baseline/` — Approved Project Plan and SRS baselines.
- `docs/decisions/` — Architecture Decision Records.
- `.github/workflows/` — Continuous integration.

## Project Governance

The approved Project Plan and SRS define the project baseline. Material changes require documented justification and project-owner approval.

The internal UTS Corporate Business Plan is not part of this public repository. Public content must be based on verified and approved corporate information.

## Development

Set-up instructions for Windows (PowerShell, Docker Desktop, VS Code) are in `docs/development-setup.md`.

Common commands: `pnpm dev`, `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm build`.

See `CONTRIBUTING.md` for development conventions.

## Production Launch Readiness

The website is not yet deployed. The following must be completed before production launch:

- Apply all Payload migrations in the target environment with the production path (`NODE_ENV=production pnpm payload migrate`); verified against a clean database on 2026-12-13.
- Provision the first Super Administrator with `pnpm create:admin` (environment-supplied credentials, minimum 12 characters) before the admin URL is reachable by anyone else; run it exactly once.
- Configure production environment variables (see `.env.example`): `DATABASE_URL`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL`, and PostgreSQL/MinIO credentials.
- Use a persistent, backed-up PostgreSQL instance (managed backups or a scheduled `pg_dump` regime with a tested restore).
- Media uses the Payload S3-compatible storage plugin (MinIO/LocalStack locally, Cloudflare R2 in production per `docs/decisions/0002-media-storage-strategy.md`); configure production object storage before uploading media at scale.
- Remove the `noindex` launch gate only after the production domain, hosting and SSL are confirmed (DL-007).
- Facebook is linked from the shared social config (`src/lib/social.ts`) to the official UTS page; LinkedIn remains linked alongside it.
- Business email is prepared but not live: enquiries are stored in the database first and notified through a configurable boundary that stays a no-op until a verified domain/provider is configured — see `docs/business-email-readiness.md`. Product pages show genuine development-build screenshots (see `docs/product-content-assets.md`); OpsPilot and MOVA remain **In Development**.
- Enable Cloudflare Turnstile on the contact form when owner Cloudflare credentials are supplied (DL-009); database-backed rate limiting, server-side validation and a honeypot are active meanwhile.
- Complete pre-deployment CMS login and administration acceptance testing at `/admin`; this has not been performed yet.
