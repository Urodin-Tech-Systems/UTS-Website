# Final acceptance verification — Organisation Owner governance & guided CMS testing

Date: 2026-12-13 · Branch: `engineering/hardening-milestone`
Base commits: `be15710` (security and CMS hardening), `ff94883` (portfolio,
governance, email readiness and interactive experience). This milestone adds
one local commit on top; **nothing was pushed, merged or deployed.**

Credentials for repeating the walkthrough are intentionally absent from this
repository; they are supplied to the owner separately in the handover report.

## 1. Organisation Owner governance (implemented & verified)

Hierarchy: **Organisation Owner** (one permanent protected account) >
additional Super Administrators (revocable delegates) > Administrator >
Editor > Author > Enquiry Manager. Role names are unchanged.

- Designation: server-managed `isOrganisationOwner` boolean on Users
  (migration `20261213_172205_add_organisation_owner`, default `false`),
  never derived from email/name/role. Granted only by controlled
  first-owner provisioning (`pnpm create:admin`, which stamps it) or the
  Owner when none exists; a second designation is refused; it can never be
  removed through the API (`assertOrganisationOwnerDesignation`; field
  write-locked `update: () => false`).
- No authenticated actor — including the Owner — can delete, suspend,
  demote or deactivate the Owner (`assertDeletableUser`,
  `assertNotLastSuperAdminDemotion`,
  `assertNotLastActiveSuperAdminSuspension`, all with `targetIsOwner`).
- No other administrator may modify the Owner at all: the Users
  `beforeChange` hook re-reads the actor's owner status from the database
  (stale sessions cannot misrepresent it) and refuses non-owner updates.
- Enforcement is server-side on every path: collection/field access plus
  hooks run for REST, GraphQL and Local API. Suspended accounts are refused
  at login (`beforeLogin`) and on every operation (`assertActiveSession`),
  so previously issued JWTs stop working immediately (AUTH-007).
- Last-active-Super-Administrator guards are retained for additional
  Super Administrators; an active Owner satisfies organisational continuity.
- Trusted server-side boundary (no actor, e.g. provisioning/test cleanup
  with `overrideAccess`) is the only exception and already holds database
  credentials; it is unreachable from the public/third-party APIs.

### Local-database state found during acceptance (owner action required)

The local development database contained **no designated real Organisation
Owner** (`owners_remaining=0` after cleanup). The sole pre-existing account
was a disposable `@example.test` suite fixture; it was briefly designated by
an automated check, identified as a fixture, removed, and replaced for the
walkthrough by a clearly disposable test owner that was deleted again after
testing. **Before any launch, the real owner account must be stamped via
`pnpm create:admin` (fresh) or the trusted operator path** described in
`docs/development-setup.md`, and confirmed in the CMS. Do not expose that
operation as a public endpoint.

## 2. Additional Super Administrator lifecycle (verified)

The Owner can promote, demote, suspend and reactivate additional Super
Administrators and delete a disposable super-admin account; suspension
immediately blocks login and rejects the previously issued JWT.
Additional Super Administrators retain normal super-admin powers over
non-owner accounts but every REST/GraphQL attempt to rename, demote,
suspend, strip the designation from, or delete the Owner returned 403
(GraphQL returned an error), and the Owner was verified unchanged
afterwards. Administrators cannot mint or self-assign the Super
Administrator role. Editor/Author/Enquiry Manager restrictions are
unchanged and covered by the existing suites.

## 3. Automated test results (local, 2026-12-13 night)

| Suite                   | Command                                                                                    | Result                                             | Exit |
| ----------------------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------- | ---- |
| Unit                    | `pnpm test:unit`                                                                           | 55 passed (6 files)                                | 0    |
| Integration (Local API) | `pnpm test:int`                                                                            | 39 passed, 8 skipped (`http-authz`, env-gated)     | 0    |
| HTTP REST+GraphQL authz | `E2E_BASE_URL=http://127.0.0.1:3100 pnpm exec vitest run tests/int/http-authz.int.spec.ts` | 8 passed                                           | 0    |
| Rate-limit regression   | `pnpm exec vitest run tests/int/rate-limit.int.spec.ts`                                    | 6 passed                                           | 0    |
| Playwright e2e          | `E2E_BASE_URL=http://localhost:3000 pnpm test:e2e`                                         | 13 passed                                          | 0    |
| TypeScript              | `pnpm typecheck`                                                                           | pass                                               | 0    |
| ESLint                  | `pnpm lint`                                                                                | 0 errors, 21 pre-existing warnings                 | 0    |
| Prettier                | `pnpm format:check`                                                                        | pass                                               | 0    |
| Production build        | `pnpm build`                                                                               | pass                                               | 0    |
| Migrations              | `pnpm payload migrate:status`                                                              | exit 0; all 4 migrations listed `Ran: No` (see §6) | 0    |
| Diff hygiene            | `git diff --check`                                                                         | clean                                              | 0    |

Defect found and fixed during this run: `tests/int/rate-limit.int.spec.ts`
used the invalid role literal `'superAdmin'` (typecheck TS2820); corrected
to `'super-admin'` and the suite re-run green. The HTTP suite includes the
forged-header bypass regression (`x-uts-rate-limit-checked`) and the
stale-JWT-after-suspension proof over real HTTP.

Node runtime note (retained, not changed): local Node is `v24.19.0` while
`package.json` declares `^22.23.5 || ^24.22.3`; pnpm prints an unsupported-
engine warning. No dependency or runtime versions were altered.

## 4. Guided CMS walkthrough (54/54 checks passed)

Executed against the running local servers with disposable test accounts
(see handover report for credentials): logins for test owner / additional
super-admin / administrator / editor; owner-protection attacks over REST
and GraphQL; admin escalation attempts; owner suspend/reactivate of an
additional Super Administrator with stale-JWT and login rejection;
disposable-user create → role-change → owner-delete; product status reads
(`opspilot` and `mova` both `availabilityStatus=in-development`); editorial
Draft → In Review → Published (editor) → Archived (owner) on a disposable
page; media upload via REST (title+alt) with storage rendering; public
contact-form enquiry submitted in the browser and verified persisted in
the CMS; CMS dashboard and Users/Pages/Products/Media/Navigation/
Enquiries/Services/Projects lists and the OpsPilot edit view opened in the
real admin UI. All disposable records created by the walkthrough
(page, media, enquiry, lifecycle user) were deleted afterwards.

Retained test data: three disposable `acceptance-*@example.test` accounts
(additional Super Administrator, Administrator, Editor) are intentionally
left in the local database so the owner can repeat the walkthrough; delete
them when done. Note: re-running `tests/int/users-access.int.spec.ts`
deletes non-fixture Super Administrators during its cleanup by design.

Product-content accuracy confirmed in CMS and on the public pages:
OpsPilot and MOVA are badged **In Development**; MOVA copy states only the
foundation/organisation-profile is implemented and wider modules are
planned; screenshots are labelled as from the current development build.

## 5. Local services (left running for owner repeat-testing)

| Service                                       | URL / port                        | Status                   | Started by                                                                                               |
| --------------------------------------------- | --------------------------------- | ------------------------ | -------------------------------------------------------------------------------------------------------- |
| PostgreSQL 17 (Docker, `uts-website-db`)      | `127.0.0.1:5432`                  | listening (pre-existing) | already running                                                                                          |
| MinIO S3 (Docker, `uts-website-minio-1`)      | `127.0.0.1:9000`, console `:9001` | listening (pre-existing) | already running                                                                                          |
| Next.js/Payload dev server                    | `http://127.0.0.1:3000`           | HTTP 200                 | restarted this session with `RATE_LIMIT_TRUST_PROXY_HEADERS=true` (required by the e2e rate-limit suite) |
| Production-mode server (`pnpm start -p 3100`) | `http://127.0.0.1:3100`           | HTTP 200                 | started this session + still running                                                                     |

Operational note: running `pnpm build` while the dev server is active
overwrites the shared `.next` output and breaks Payload-admin hydration on
the dev server (blank admin). The CMS walkthrough therefore used the
production server (`http://127.0.0.1:3100/admin`). Restart the dev server
after any production build before using `:3000/admin`.

## 6. Migrations note

`migrate:status` reports all four migrations `Ran: No` locally because the
adapter uses `push: { force: true }` outside production
(`src/payload.config.ts`), so the local schema (including
`is_organisation_owner`) is auto-pushed and migration history is not
recorded. Production (`push: false`) must run `pnpm payload migrate`
against a clean database — recorded as a pre-launch step, not executed
against the already-pushed local database.

## 7. Visual acceptance

Viewports: desktop 1280px, tablet 800px, mobile 390px. Pages: home,
services, products, OpsPilot, MOVA, projects, contact (incl. submitted
state), footer, CMS dashboard, CMS Users/Pages/Products/Media/Navigation/
Enquiries/Services/Projects lists and OpsPilot edit view
(`verification-screenshots/final-acceptance/01…22*.png`).

Findings: zero horizontal overflow at all three viewports; zero broken
images after scroll-through on checked pages; hero visible with
`prefers-reduced-motion` and with JavaScript disabled; `noindex, nofollow`
robots meta present; Facebook + LinkedIn footer links present; no clipped
or overlapping text observed. Earlier evidence in
`verification-screenshots/` was preserved untouched.

## 8. Email readiness

Unchanged boundary: enquiries are persisted to the database **before** any
notification is attempted (`src/lib/enquiry-notifications.ts` via the
contact action); with no email adapter configured Payload logs a benign
warning and submission still succeeds (proven by the browser enquiry in
§4 and the notification unit tests). Logs expose no enquiry content or
credentials (rate-limit keys are hashed; errors are generic). The approved
public contact details are unchanged; no domain, mailbox, DNS record or
provider was created or configured, and the site makes no live-email
claim. Operator checklist remains in `docs/business-email-readiness.md`.

## 9. Git & secret safety

- Branch `engineering/hardening-milestone`, ahead of `origin/main` by the
  two base commits plus this milestone's single local commit. **No push,
  merge, PR, hosted CI or deployment occurred.**
- Pre-existing untracked evidence/scratch files were preserved (not
  deleted to tidy the tree); this session's temporary credential/script
  files were removed before committing.
- No `.env` values were printed, copied into reports, or committed. Test
  account passwords exist only in the owner handover message.

## 10. Outstanding issues & owner decisions

1. **Designate the real Organisation Owner** on the target database via
   `pnpm create:admin`/trusted operator path and confirm in the CMS
   (local DB currently has no designated real owner — see §1).
2. **Production migrations:** run `pnpm payload migrate` on the clean
   production database before first production start (`push: false`).
3. Delete the retained disposable `acceptance-*@example.test` accounts
   after owner repeat-testing.
4. Decide Node runtime alignment (`v24.19.0` local vs declared engines).
5. Business email domain/provider selection (checklist in
   `docs/business-email-readiness.md`); Turnstile credentials if desired.
6. Approve the push + hosted CI phase (next milestone). Until then the
   site remains `noindex` and undeployed.
