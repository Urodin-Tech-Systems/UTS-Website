# Portfolio Achievement Evidence - UTS Website Engineering Hardening

> **Status update (2026-12-15):** the milestone described below as
> branch-local and "not yet merged/pushed/deployed" was subsequently merged
> into `main` as PR #4 (merge commit `0a95b27`, 2026-12-14) with CI passing,
> after the MinIO startup and Playwright port/migration CI corrections.
> Test totals in this record are the 2026-12-13 snapshot (unit 49, HTTP 8/8);
> final totals are in §11 of `docs/verification-2026-12-13-final-acceptance.md`.
> No production deployment followed the merge. This document is retained as
> the dated evidence record; read it in that sense.

Recorded 2026-12-13 under the standing milestone-documentation requirement.
This is evidence for a future deliberate CV/LinkedIn update; it is not a
rewritten CV or profile.

## Project and milestone

- **Project:** UTS Website - corporate website and CMS for Urodin Tech Systems
  (Next.js, Payload CMS, PostgreSQL).
- **Milestone:** Post-launch engineering hardening and deployment readiness
  (branch `engineering/hardening-milestone`, baseline `origin/main` `c3d3e6b`;
  implementation complete locally at the time of recording; merged into
  `main` via PR #4 on 2026-12-14 — see status update above).

## Engineering problem addressed

The public website was owner-approved and pushed, but production readiness
depended on unverified controls: whether role-based authorization actually
held at the HTTP boundary (not just in server-side unit tests), whether a
suspended administrator's already-issued session truly stopped working,
whether the production migration path worked on an empty database, and
whether enquiry/login endpoints resisted automated abuse without adding a
Redis service the stack explicitly excludes.

## Personal contribution and responsibilities

- Project owner direction and decisions: approved the hardening scope and
  sequence, approved CMS-driven navigation (BR-03), accepted the four-state
  editorial workflow (BR-09), and deferred Turnstile pending credentials.
- Engineering execution was performed with AI coding-agent tooling under
  owner-approved scope and review gates (plan then build, evidence required
  per stage, no push/merge/deploy without approval). This record does not
  claim sole authorship of agent-executed implementation; the owner's role
  was direction, approval, and acceptance.

## Technologies and methods

TypeScript, Next.js (App Router, Server Actions), Payload CMS 3 (Local API,
REST, GraphQL, hooks/access control), PostgreSQL (Drizzle adapter,
migrations), S3-compatible storage (MinIO locally), Vitest, Playwright,
GitHub Actions, Docker Compose, pnpm.

## Concrete implementation outcomes

- Database-backed fixed-window rate limiter (hashed keys, no personal data
  stored) protecting the contact server action, public Enquiries REST
  creation and CMS login - designed to be provable independently of
  Payload's native account lockout.
- CMS Navigation collection made the source of truth for public navigation
  with server-side destination/cycle validation and an approved-content
  fallback; public design unchanged.
- CI hardened: MinIO service + bucket initialisation for real S3 media
  tests, branch triggers for `feature/**`/`engineering/**`, and an explicit
  production-server step for HTTP authorization tests so security suites
  cannot pass by skipping.
- New HTTP-boundary authorization suite (REST + GraphQL, real JWTs,
  stale-session suspension proof) and E2E burst tests.
- Documentation reconciled with shipped behavior (access control,
  baseline-review BR-03/09/10, ADR-0006 addendum, decision log DL-015,
  development setup, README, verification report).

## Verification evidence

- Unit tests: 49/49 passed.
- Integration tests: 38 passed against PostgreSQL + MinIO (media/S3
  included); HTTP suite gated locally when no server is running.
- HTTP authorization suite against a production server: 8/8 passed,
  including the stale-JWT suspension scenario.
- Rate limiting: unit 6/6, integration 6/6, HTTP/E2E bursts 4/4 against
  the production server (REST 429 after 5, login 429 after 10, contact
  action limited after 5) with thresholds unchanged, including a
  regression test proving a forged rate-limit exemption header cannot
  bypass the limiter (audit correction, 2026-12-13).
- Clean-database proof: `NODE_ENV=production payload migrate` exit 0 on an
  empty database (20 tables); first-admin provisioning created one Super
  Administrator and refused weak password (exit 1), duplicate account
  (exit 1) and second provisioning (exit 1).
- Production runtime: build succeeded; `/`, `/services`, `/products`,
  `/projects`, `/contact`, `/admin` all HTTP 200 under `pnpm start`.
- Full regression exit codes and counts:
  `docs/verification-2026-12-13-hardening.md`.

## Skills demonstrated

Server-side authorization design (fail-closed role helpers, field access,
defence-in-depth hooks), session-revocation reasoning, abuse-resistance
design within infrastructure constraints, production migration discipline,
HTTP/GraphQL security testing, E2E burst testing, CI service orchestration
(Postgres/MinIO), and evidence-based technical documentation.

## Suitability for CV / LinkedIn

Yes, with accurate framing (direction/ownership plus supervised
agent-assisted implementation; merged hardening milestone, not a production
deployment). Suggested one-line claim: "Hardened a Next.js/Payload corporate
CMS for deployment: HTTP/GraphQL authorization and stale-session tests,
database-backed rate limiting, clean-database migration and first-admin
provisioning proofs, MinIO-backed media integration tests in CI."
