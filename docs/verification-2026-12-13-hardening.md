# Engineering Hardening Verification Report â€” 2026-12-13

> **Historical snapshot — superseded in part.** This report records the
> 2026-12-13 local hardening run as it stood on that date (branch-local, not
> yet pushed). It remains accurate as a record of that run, including its
> point-in-time test totals (unit 49→53, HTTP 8/8) and local ports. For the
> final state — Organisation Owner designation, PR #4 merge (`0a95b27`,
> 2026-12-14), CI corrections, and final totals (unit 58, integration 47
> passed + 12 HTTP-gated, HTTP 12/12, ESLint 0 errors / 21 warnings) — see
> §11 of `docs/verification-2026-12-13-final-acceptance.md` (2026-12-15).
> Statements below such as "no commits were made", "no push was made" and
> "hosted CI has not been executed" describe 2026-12-13 only.

Branch: `engineering/hardening-milestone` (baseline `origin/main` `c3d3e6b`).
No commits were made during this exercise; nothing was pushed, merged or
deployed. Local runtime: Node `v24.19.0` (pnpm prints an engine warning â€”
`engines` wants `^22.23.5 || ^24.22.3`; CI uses `.nvmrc` `22.23.5`). This is
recorded as a local-environment note, not an application defect.

Status legend: **Implemented** Â· **Automated-test verified** Â·
**Manually verified (local production server)** Â· **Deferred** Â·
**Not implemented**.

## P1 â€” Trustworthy CI foundations

- Prettier: the 35 previously flagged files were formatted in an earlier
  step; this session's new/changed files were formatted with
  `prettier --write` on the exact 10 files flagged by `format:check`.
  Final gate in the regression run below.
- MinIO in CI: `.github/workflows/ci.yml` provisions an `elestio/minio`
  service, initialises bucket `uts-website-media` with a public-read
  policy, and passes the S3 env to the integration job. Local MinIO
  container verified healthy and used by the media integration tests
  (integration suite green, Â§Regression).
- Branch triggers: push on `main`, `feature/**`, `engineering/**`; PRs to
  `main`. **Implemented** (workflow inspected); not evidence of a hosted
  run â€” no push was made.

## P2 â€” Security assurance

### HTTP authorization (REST + GraphQL, real JWTs) â€” Automated-test verified

`tests/int/http-authz.int.spec.ts` (8 tests) creates role fixtures via the
trusted Local API, then obtains real tokens from `POST /api/users/login`
and asserts against a running production server (`E2E_BASE_URL`):

- Anonymous `GET/POST /api/users` and `GET /api/enquiries` â†’ 403.
- Anonymous posts list contains only `published`; draft by-id â†’ 403/404;
  author reads own draft (200) but publish PATCH â†’ 403; enquiry-manager
  draft read â†’ 403/404.
- Admin minting `super-admin` â†’ 403; admin creating an `author` â†’ 201;
  editor creating users â†’ 403; author PATCH escalation against the
  super-admin â†’ 403/404 with role verified unchanged in the DB.
- Enquiries list: enquiry-manager 200 (fixture present); author, editor
  and admin all 403.
- Public enquiry creation â†’ 201 (positive path).
- GraphQL: anonymous `Users`/`Enquiries` â†’ Forbidden errors; editor
  `Users` returns only self; author `Enquiries` denied; enquiry-manager
  `Enquiries` succeeds; anonymous `Posts` excludes drafts.

Result: **8/8 passed** (command in Â§Regression). The suite is gated on
`E2E_BASE_URL`; CI now provides a production server in an explicit step
(see P5), so it cannot pass by skipping in CI. Locally without a server
it reports 8 skipped â€” this is intentional and documented.

### Stale-session suspension â€” Automated-test verified

The same suite logs in over HTTP, confirms the token works (200),
suspends the user server-side (`isActive=false`), then reuses the
already-issued JWT: protected reads are denied (401/403/404 band, actual
403 from the session-revocation hooks) and a fresh login returns 403.
This is the genuine stale-token scenario, not a refetched user object.

### Clean-database migrations â€” Verified locally (production path)

Empty database `uts_clean_test` created in the local Postgres container;
`NODE_ENV=production pnpm payload migrate` â†’ **exit 0**, all three
migrations applied (`20261211_234826`, `20261212_174951_â€¦`,
`20261213_063703_add_rate_limits`). Verified schema: 20 public tables
including `rate_limits` with columns `bucket`, `key_hash`, `count`,
`window_start`, `expires_at` only (no email/IP storage). Production
config confirmed `push: false` in `src/payload.config.ts`.

### First-administrator provisioning â€” Verified locally

Against the clean database with `NODE_ENV=production`:

| Attempt                                        | Exit | Evidence                                                         |
| ---------------------------------------------- | ---- | ---------------------------------------------------------------- |
| Password `short` (< 12 chars)                  | 1    | `ADMIN_PASSWORD must be at least 12 characters.`                 |
| Valid first Super Administrator (env-supplied) | 0    | `Super Administrator created: clean-admin@example.test`          |
| Same email again                               | 1    | `A user with email â€¦ already exists. Nothing was changed.`     |
| Different email (second provisioning)          | 1    | `A Super Administrator already exists. Nothing was changed; â€¦` |

Final `users` count in the clean database: exactly 1. No credentials are
committed; the test password existed only in the operator shell.

## P3 â€” BR-10 rate limiting â€” Automated-test verified + E2E verified

- Unit: `tests/unit/rate-limit.spec.ts` â€” 5/5 (inside the 46/46 unit run).
- Integration: `tests/int/rate-limit.int.spec.ts` â€” 5/5 (inside int run):
  persistence, hashed-only keys, counter not incremented when throttled,
  window reset reuses the same row at count 1, login limiting proven
  independent of Payload native lockout (nonexistent account AND
  successful logins, which native lockout does not count), public enquiry
  hook limiting.
- HTTP/E2E against the production server
  (`tests/e2e/rate-limit.e2e.spec.ts`): direct REST burst 5Ã—201 then 429
  (body contains no email); HTTP login burst 10Ã—401 then 429 (missing
  account, isolating the custom limiter); contact server action 5
  submissions succeed, 6th shows "Too many submission attemptsâ€¦".
  First run: 2 passed / 1 failed â€” the failure was a test locator
  strict-mode clash with Next's route announcer, while the limit message
  was in fact rendered; after scoping the locator: **3/3 passed**.
- Thresholds were not weakened. Turnstile: **Deferred** pending owner
  Cloudflare credentials (DL-009/DL-015).

## P4 â€” CMS navigation (BR-03) and editorial workflow (BR-09)

- Navigation â€” **Implemented, automated-test verified**: collection is
  source of truth with seeded approved items, ordering/visibility,
  one-level nesting, destination/URL-scheme validation, self-parent and
  cycle prevention (`src/lib/navigation.ts`, `Navigation.ts` hooks),
  published-only public reads, and fallback to the approved static items.
  Evidence: `tests/unit/navigation.spec.ts` 7/7 (inside unit run),
  BR-03 block in `tests/int/content-access.int.spec.ts` (inside int run).
- Editorial â€” **Implemented, automated-test verified**: four-state
  lifecycle and role transitions as documented in
  `src/access/editorial.ts`; author-publish and admin-publish refusals
  are covered at both Local API and HTTP layers. No assignment,
  notification or rejection-reason features (out of scope by decision).

## Production runtime verification (supersedes dev-server checks)

- `pnpm build` succeeded (see Regression for the corrected final run).
- Production server (`pnpm start`, port 3001): `GET /`, `/services`,
  `/products`, `/projects`, `/contact`, `/admin` all **200**.
  `/admin` serves the Payload CMS administration interface
  ("Dashboard | UTS CMS", login redirect). No CMS login/acceptance test
  was performed â€” that remains pre-deployment acceptance.
- Server log: clean startup; only the expected "no email adapter"
  warning and structured `rate_limit_rejected` warnings during burst
  tests (hashed key prefix + retry-after only; no message bodies or
  personal data logged).

## P5 â€” CI and documentation

- CI: added an explicit "HTTP authorization tests (production server)"
  step to the integration job in `.github/workflows/ci.yml`: starts
  `pnpm start` with the CI database/MinIO env and
  `RATE_LIMIT_TRUST_PROXY_HEADERS=true`, waits for readiness, runs the
  HTTP suite with `E2E_BASE_URL`, and tears the server down via trap.
  **Locally verified equivalent** (same command against a locally started
  production server: 8/8). The hosted workflow itself has **not** been
  executed â€” no push was made, so this is not claimed as CI evidence.
- Jobs present: quality (typecheck, lint, format:check, unit),
  integration-and-build (Postgres + MinIO services, bucket init,
  integration tests, production build, HTTP authz step), e2e (build +
  Playwright against `pnpm start`). No deployment automation.
- Documentation reconciled: `docs/baseline-review.md` (BR-03/09/10
  resolved), `docs/access-control.md` (hardening update: HTTP/GraphQL
  evidence, stale-session resolved, audit resolved), ADR-0006 addendum,
  `docs/decision-log.md` DL-015, `docs/development-setup.md` Â§11 (admin
  route `/admin`, production migrate path, first-admin operator
  procedure, HTTP-test procedure). This report is the refreshed
  verification record; the earlier untracked
  `STAGE-2A-2B-VERIFICATION-REPORT.md` was preserved untouched.

## Regression (this session)

Commands run with pnpm (Node engine warning noted above; exit codes are
the pnpm process codes):

| Step | Command                             | Exit                        | Result                                                                                                                                       |
| ---- | ----------------------------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | `pnpm test:unit`                    | 0                           | 46/46 passed (5 files)                                                                                                                       |
| 2    | `pnpm typecheck`                    | 2 â†’ fixed â†’ (final run) | `http-authz` header helper typing; fixed with `Record<string,string>` return type                                                            |
| 3    | `pnpm lint`                         | 0                           | 0 errors (warnings only)                                                                                                                     |
| 4    | `pnpm format:check`                 | 1 â†’ fixed â†’ (final run) | 10 hardening files formatted via `prettier --write`                                                                                          |
| 5    | `pnpm test:int`                     | 0                           | 37 passed, 8 skipped (HTTP suite gated locally), incl. rate-limit, navigation/content-access, users-access AUTH-007, S3 media vs local MinIO |
| 6    | `pnpm build`                        | 1 â†’ fixed â†’ compiled    | failure was the same embedded typecheck error; after fix `âœ“ Compiled successfully`                                                         |
| â€”  | HTTP authz vs production server     | 0                           | 8/8 passed                                                                                                                                   |
| â€”  | E2E rate-limit vs production server | 0                           | 3/3 passed (after locator correction)                                                                                                        |

## Remaining / deferred â€” honestly stated

- **Deferred:** Cloudflare Turnstile (needs owner credentials); production
  hosting/deployment and CMS login acceptance (pre-deployment phase);
  Facebook page link, Projects imagery, OpsPilot/MOVA content updates
  (owner-supplied later; public copy untouched here).
- **Pending decision:** Founder confirmation of the ADR-0006
  admin/super-admin boundary (unchanged, conservative interim in force).
- **Environment note:** local Node is 24.19.0 while `engines`/`.nvmrc`
  target 22.23.5 (CI) â€” all local gates passed under 24.19.0 with only the
  engine warning; aligning the local runtime remains an operator action.
- **Not claimed:** hosted CI green (no push performed), production
  verification of any kind.

## Audit corrections (final pre-commit review, 2026-12-13)

An independent read-only audit found two major and six minor issues;
all eight owner-approved corrections were then implemented and
re-verified locally (no commit/push):

1. **Major — forgeable rate-limit bypass removed.** The Enquiries hook
   no longer honours a client-supplied `x-uts-rate-limit-checked`
   header. The contact server action no longer pre-consumes buckets;
   the hook counts every genuine HTTP create exactly once (the action
   carries only a server-resolved client key into its synthetic request
   context). Regression tests: forged header still receives 429 at
   integration level and as the 6th HTTP REST burst request.
2. **Major — trusted proxy documented.** `RATE_LIMIT_TRUST_PROXY_HEADERS`
   added to `.env.example` and explained in `docs/development-setup.md`
   §11: unset means one shared `direct` bucket; enable only behind a
   known trusted proxy that supplies trustworthy client-IP headers.
   Proxy-trust logic unchanged.
3. **Minor — migration rollback ordering fixed.**
   `20261213_063703_add_rate_limits` `down()` now drops the FK
   constraint, rels index and `rate_limits_id` column before dropping
   `rate_limits`. Verified on a disposable clean PostgreSQL database:
   migrate up (exit 0, 20 tables) → `payload migrate:down` (exit 0,
   table/column/index gone) → migrate up (exit 0, table, column and
   indexes restored); disposable database dropped afterwards.
4. **Minor — concurrency limitation documented.** `consumeRateLimit` is
   find-then-update and can lose increments under concurrent load; a
   future atomic PostgreSQL increment is recorded as the remedy. No
   atomicity is claimed.
5. **Minor — keyHash uniqueness invariant enforced.** Callers must
   prefix key material with `${bucket}|`; `consumeRateLimit` throws
   otherwise (unit-tested). All existing call sites comply; hash-only
   storage unchanged.
6. **Minor — navigation invalid-data diagnostics.** Write-time
   validation already rejects self-parenting/cycles/excess depth.
   `buildNavTree` now reports excluded unsafe/missing-label/unreachable
   documents via an optional `onInvalid` callback; `getNavigationItems`
   logs reason + document id server-side and warns when published
   navigation exceeds the 100-record retrieval cap. Valid-data output
   is unchanged; unit tests cover unsafe, overly deep and cyclic cases.
7. **Minor — historical snapshot restored.** The whitespace-only
   reformat of `20261212_174951_add_brief_content_fields.json` was
   reverted to its committed contents; the file no longer differs.
   Because the committed snapshot is not Prettier-formatted, generated
   migration snapshots (`src/migrations/*.json`) were added to
   `.prettierignore` so `format:check` passes without reformatting
   migration history (snapshot contents unchanged).
8. **Minor — scratch files excluded.** `test-config*.mjs`,
   `test-upload-simple.mjs`, `src/components/layout/UTS logo (1).png`
   and `regression-summary.txt` remain on disk untouched and unstaged;
   `STAGE-2A-2B-VERIFICATION-REPORT.md` and all 19
   `verification-screenshots/` files are preserved intact.

Correction-session results (local Node 24.19.0; exit codes are the
process codes): unit 49/49 (exit 0); targeted rate-limit integration
6/6 (exit 0); typecheck exit 0; ESLint exit 0 (0 errors, 17 warnings);
production build exit 0; HTTP authorization suite 8/8 against the
production server (exit 0); Playwright rate-limit E2E 4/4 including the
forged-header regression (exit 0); full integration suite 38 passed /
8 skipped (exit 0; the 8 skips are the locally gated HTTP suite, which
passed separately against the production server); `format:check`
exit 0. Production server
was stopped cleanly after verification. Hosted CI has still **not**
been executed (no push), and no production deployment or CMS login
acceptance is claimed.

## Final content, portfolio, governance, email-readiness and interactive-experience milestone (2026-12-13, local)

Implemented and verified locally this session (Node v24.19.0 vs the 22.23.5 target — engine warning retained, versions unchanged): unit tests 53/53 (exit 0, including new suspension-guard and email-notification boundary tests); targeted integration users-access + rate-limit 16/16 (exit 0); full integration suite 38 passed / 8 skipped (exit 0; skips are the locally gated HTTP suite); HTTP authorization suite 8/8 against the production server (exit 0); Playwright E2E 13/13 (exit 0 — 4 rate-limit including forged-header regression, 9 smoke); typecheck exit 0 (one interface defect found and fixed); ESLint exit 0 (0 errors, 17 pre-existing warnings); format:check exit 0; production build exit 0 (run twice — second build after removing lazy-loading from the two-image product gallery, which visual inspection showed could appear blank in captured screenshots). CMS content re-seeded (exit 0). Routes /, /services, /products, /products/opspilot, /products/mova, /projects, /contact, /admin all returned HTTP 200 from the production server; the official Facebook link is present in the footer; desktop/tablet/mobile screenshots were visually inspected (no horizontal overflow, correct In Development pills, gallery images render).

Scope honesty: OpsPilot is presented as In Development with P0.5 audit-viewer work described as in progress (it is uncommitted on its development branch); MOVA Slice C is described as merged and CI-passed in its own repository, not deployed. Business email is a configured-or-no-op notification boundary only (src/lib/enquiry-notifications.ts) — no domain, mailbox, DNS or live delivery exists, and enquiries remain stored in the database independently of email. Two AI-generated illustrative images were produced in Canva but not embedded (only signed 200px thumbnails were exposed; see docs/product-content-assets.md). Hosted CI has not been executed (no push); no deployment, merge or production CMS login acceptance is claimed.
oindex remains in place until the authorised launch.
