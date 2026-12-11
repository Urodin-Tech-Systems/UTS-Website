# Urodin Tech Systems — Corporate Website

**Innovating Tomorrow, Empowering Business Today!!!!**

The official corporate website and content-management platform for Urodin Tech Systems (UTS).

## Project Status

- Current stage: Documentation baseline and application foundation.
- Project Plan: Version 1.1 — Approved.
- SRS & Technical Architecture: Version 1.0 — Approved.
- Implementation: Application foundation in place (Next.js, Payload CMS, PostgreSQL, Tailwind, tests and CI). The CMS content model and public website are not yet built.

This repository is a work in progress. It is not a deployed or production-ready website, and the placeholder home page is not indexable.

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
