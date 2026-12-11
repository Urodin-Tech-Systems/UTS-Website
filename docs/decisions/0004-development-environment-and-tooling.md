# ADR-0004: Development Environment and Tooling Baseline

- **Status:** Accepted
- **Date:** 2026-12-10
- **Decision owner:** Founder / Project Owner
- **Related requirements:** SRS §6, §6.2, §17, §18, §19, §21 (Stages 0–1); Project Plan §11, §14.3

## Context

The SRS approves the stack but requires exact versions to be selected and verified at implementation time, with compatible stable packages, a committed lockfile and reproducible builds. Development happens on Windows 11 with PowerShell and VS Code, and Docker-based local development is preferred.

## Decision

**Runtime and package management**

- Node.js `^22.23.5 || ^24.22.3` (Payload 3.94.2 engine range). `.nvmrc` pins `22.23.5` for CI.
- pnpm 10.34.9, activated through Corepack and pinned in `packageManager`. `pnpm-lock.yaml` is committed and CI installs with `--frozen-lockfile`.
- Build scripts are allowed only for `esbuild`, `sharp` and `unrs-resolver`.

**Application stack (exact pins)**

| Package                                                      | Version        | Note                                                         |
| ------------------------------------------------------------ | -------------- | ------------------------------------------------------------ |
| payload, @payloadcms/next, db-postgres, richtext-lexical, ui | 3.94.2         | Latest 3.x at least 14 days old when selected                |
| next                                                         | 16.4.6         | Inside Payload's supported range; matches Payload's template |
| react, react-dom                                             | 19.2.9         | Inside Payload's supported range                             |
| typescript                                                   | 5.9.3          | Conservative; TypeScript 7 is not adopted yet                |
| tailwindcss, @tailwindcss/postcss                            | 4.3.5          |                                                              |
| vitest                                                       | 4.0.18         | Version used by Payload's template for this release          |
| @playwright/test                                             | 1.63.0         |                                                              |
| eslint, eslint-config-next                                   | 9.39.5, 16.4.6 | ESLint 9 kept; flat config from eslint-config-next           |
| prettier                                                     | 3.10.1         |                                                              |
| sharp                                                        | 0.35.4         |                                                              |

**Version policy**

- Direct dependencies use exact versions. Upgrades are deliberate, individually reviewed and recorded.
- Prefer releases at least 14 days old, and prefer combinations validated by Payload's own template.
- Zod is part of the approved stack but is introduced with the enquiry validation work, not before it is used.

**Local environment**

- PostgreSQL 17 runs in Docker Compose on `127.0.0.1` only; the application runs on the host.
- Configuration comes from `.env` (ignored by Git) with `.env.example` as the contract. Compose refuses to start without explicit database credentials.
- Development uses Payload's automatic schema push. Production uses versioned migrations (SRS §12.3), introduced in the CMS phase.
- Administrator creation uses a controlled script (`pnpm create:admin`), per SRS §10.4.

## Options Considered

- Newest versions of everything: rejected; several were published within days of selection and are not yet validated by Payload.
- Running the app inside Docker for development: rejected for now; slower on Windows with no benefit at this stage.
- Dev Containers: not adopted; may be revisited.

## Consequences

- The environment is reproducible from `.env.example`, the lockfile and `docs/development-setup.md`.
- Newer majors (TypeScript 7, ESLint 10, Vitest 5) are available and deferred until validated against Payload.

## Review Triggers

A Payload upgrade, a security advisory affecting a pinned package, or a change in Node.js support windows.
