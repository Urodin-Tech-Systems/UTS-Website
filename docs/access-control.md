# CMS Access Control (Stage 2A)

Authority: SRS §3 (user classes), §4.10 (AUTH-001…007), §10 (authentication &
authorization), §15.3 (administrative security), §17 (security tests).
Implementation: `src/access/` (roles, helpers, guards) and
`src/collections/Users.ts`. Future content/enquiry/media collections must reuse
these helpers; they must not invent parallel role checks.

## Current status (2026-12-15)

Stage 2A text below is preserved for traceability. The current model adds:
content collections with the four-state editorial workflow, CMS navigation,
audit history, and the permanent Organisation Owner above the five roles.
Governance decisions DL-016/DL-017 and the ADR-0006 addenda are implemented
and merged via PR #4 (merge commit `0a95b27`, CI passing). The final HTTP
authorisation result is 12/12; the 8/8 figure in the hardening update below
is the earlier 2026-12-13 snapshot. Owner provisioning: `pnpm create:admin`
stamps the Owner on a fresh deployment; `pnpm provision:owner` designates an
existing account or creates a new one when no Owner exists. See
`docs/organisation-owner-runbook.md`. Production Owner provisioning is pending
a production database.

## Roles

| Role              | SRS authority                                                                                                                                   | Stage 2A meaning                                                             |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `super-admin`     | Full CMS administration, account & role management, enquiry administration, configuration, audit, sensitive-content approval (§3.2)             | Everything the Users collection allows (see matrix)                          |
| `admin`           | Approved technical/operational administration; must not imply unrestricted access to every business record or security-sensitive setting (§3.3) | Operational user administrator for non-super accounts only (ADR-0006)        |
| `editor`          | Create/edit assigned content, drafts, submit for review, permitted media; publication rights separate (§3.4)                                    | Own profile only in Stage 2A; content rights arrive with content collections |
| `author`          | Create content, edit own drafts, submit for review (§3.5)                                                                                       | Own profile only in Stage 2A                                                 |
| `enquiry-manager` | View enquiries, update status, follow-up notes; cannot administer users or change configuration (§3.6)                                          | Own profile only in Stage 2A; lateral role — implies no content rights       |

Every account must carry a valid role (`required`, no default). A missing or
invalid role grants no privileges (fail closed), which also covers legacy
foundation accounts created before roles existed: they can still read their
own profile, and a Super Administrator can assign them a role in the CMS.

## Permission matrix — Users collection (enforced server-side)

| Operation                  | Public    | Super-admin                        | Admin                                                         | Editor / Author / Enquiry Mgr                                        |
| -------------------------- | --------- | ---------------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------- |
| Create user                | ✗         | ✓ any role incl. `super-admin`     | ✓ roles except `super-admin`                                  | ✗                                                                    |
| Read users                 | ✗         | ✓ all                              | ✓ all except super-admin accounts                             | Own account only                                                     |
| Update user                | ✗         | ✓ all, any role                    | ✓ non-super accounts, roles except `super-admin`; own profile | Own profile only; `name` editable, `role`/`isActive` writes stripped |
| Delete user                | ✗         | ✓ (not self, not last super-admin) | ✓ non-super, non-self accounts                                | ✗                                                                    |
| Unlock account             | ✗         | ✓ all                              | ✓ non-super accounts                                          | ✗                                                                    |
| Assign `super-admin` role  | ✗         | ✓                                  | ✗                                                             | ✗                                                                    |
| Suspend (`isActive=false`) | ✗         | ✓                                  | ✓ non-super accounts                                          | ✗ (cannot change own flag)                                           |
| Login                      | ✗ account | ✓                                  | ✓                                                             | ✓ unless suspended                                                   |

Suspended accounts (`isActive === false`, AUTH-007) are refused at login
(`beforeLogin` hook) and every access helper treats them as privilege-less,
so an existing session grants nothing after suspension. Removal is the
guarded delete above. Session expiry itself remains Payload-managed.

## How enforcement works (defence in depth)

1. **Collection access** (`access.create/read/update/delete/unlock`) —
   boolean/`Where` constraints checked by Payload on REST, GraphQL and the
   Local API (`overrideAccess: false`) alike (§3.7: hiding buttons is not
   authorisation).
2. **Field access** — only user administrators (super-admin/admin) may write
   `role` or `isActive`; non-managers' writes to those fields are stripped.
3. **Hooks** (`beforeChange`/`beforeDelete`/`beforeLogin`) — role-assignment
   rules (`canAssignRole`), last-super-admin demotion/deletion guards and
   self-deletion guard run on every authenticated mutation, including direct
   API calls that bypass the admin UI. Managers who may pass field access
   (e.g. an admin submitting `role: 'super-admin'`) are explicitly rejected
   by the hook.

`overrideAccess: true` remains a trusted server-side boundary (scripts,
tests, Payload internals): it skips access checks by design, but hooks still
run whenever an authenticated actor is present.

## First Super Administrator provisioning (§10.4)

- Provision with `pnpm create:admin` **before** the admin URL is reachable by
  anyone else. The script assigns `super-admin`, refuses duplicate emails,
  and refuses to run once any Super Administrator exists.
- Payload's first-user registration only works while the users collection is
  empty, and the `beforeChange` hook requires that first account to carry
  the `super-admin` role. Once provisioned, public registration is closed
  (AUTH-003) because the collection is no longer empty.
- No default passwords anywhere; credentials come only from the operator's
  shell environment (see `docs/development-setup.md` §6).
- Recovery if the last Super Administrator is lost is an operator procedure
  (trusted server access running the provisioning script against a database
  with no super-admin), not a public endpoint.

## Capability helpers for future collections

`src/access/helpers.ts` provides fail-closed predicates future stages must
compose instead of re-checking role strings: `isSuperAdmin`, `canManageUsers`,
`canAssignRole`, `canManageUserAccount`, `isContentContributor`,
`canManageContent`, `canManageEnquiries`, `isSelf`, `hasRole`/`hasAnyRole`.
Publication rights (§3.4/§9.4) are deliberately **not** granted by any Stage
2A helper: they must be decided when the content collections land, and
`editor` must not silently gain publish rights then.

## Former open decisions for the Founder (all resolved — see hardening update below)

These SRS points are genuinely under-specified; Stage 2A ships the
conservative reading above (ADR-0006). Confirmation or change is requested:

1. **Admin boundary (§3.3):** may `admin` create/manage non-super accounts
   (current implementation), or should user administration be super-admin
   only? May `admin` receive enquiry or configuration rights later, and
   which? "Permissions depend on assigned responsibilities" suggests
   per-person scoping the single-role model cannot express — confirm one
   `admin` role is sufficient for now.
2. **Suspended sessions:** suspension blocks new logins and all helper-based
   access immediately, but an already-issued Payload JWT remains nominally
   valid until expiry for code paths that do not consult the helpers.
   Acceptable for Stage 2A, or is immediate session revocation required
   before any non-development deployment?
3. **Audit history (§3.2, CMS-013):** not implemented in Stage 2A (no audit
   collection exists yet). Confirm it is scheduled with the content-model
   stage rather than expected now.

## Hardening verification update (2026-12-13)

The Stage 2A text above is preserved for traceability. Post-push hardening
(P2) additionally verified this model at the real HTTP boundary, with JWTs
issued by `POST /api/users/login` against a production-mode server
(`tests/int/http-authz.int.spec.ts`, 8/8 passed locally; wired as an
explicit CI step that starts the production server - see
`.github/workflows/ci.yml`):

- REST: anonymous denial on users/enquiries; published-only public posts;
  author own-draft read and publish refusal; admin cannot mint a
  super-admin (403) but can create non-super users; editor cannot create
  users; author role-escalation PATCH refused with the target role
  unchanged; enquiries restricted to super-admin and enquiry-manager
  (admin receives 403).
- GraphQL: anonymous `Users`/`Enquiries` queries return Forbidden errors;
  editor `Users` query returns only their own account; enquiry-manager
  `Enquiries` query succeeds; author `Enquiries` query is denied.
- Suspended sessions (AUTH-007, formerly open decision 2): genuinely
  verified. A JWT issued before suspension is refused after `isActive`
  is set to false (protected REST reads denied; fresh login returns 403).
  Enforcement is the `assertActiveSession` beforeRead/beforeChange/
  beforeDelete/beforeOperation hooks plus fail-closed helpers, so this
  does not depend on the client discarding the token. **Resolved.**
- Audit history (formerly open decision 3): the AuditLogs collection and
  audit hooks were implemented with the content stage; they are not part
  of Stage 2A and are exercised by the integration suites. **Resolved.**
- Admin boundary (open decision 1): **decided 2026-12-13.** The owner is
  initially the sole Super Administrator as an operating state, not a
  permanent restriction. Multiple Super Administrators are supported: a
  Super Administrator can create/appoint and revoke other Super
  Administrators and suspend/reactivate accounts. `admin` is the delegated
  lower-privilege operational role (content/media and non-super account
  operations only; it cannot assign `super-admin`, manage super-admin
  accounts, or escalate itself). See ADR-0006 addendum (2026-12-13).
  A further continuity guard now refuses suspension of the last _active_
  Super Administrator (`assertNotLastActiveSuperAdminSuspension`), alongside
  the existing self-deletion and last-super-admin demotion/deletion guards;
  verified by unit and Local API integration tests.

Clean-database deployment path (also P2): against a newly created empty
PostgreSQL database, `NODE_ENV=production pnpm payload migrate` applied
all migrations successfully (production config has `push: false`), and
`pnpm create:admin` created the first Super Administrator from
environment-supplied credentials, refused a shorter-than-12-character
password, refused a duplicate email, and refused a second provisioning
run once a Super Administrator exists. Exactly one user remained.

Rate-limiting security notes (audit corrections, 2026-12-13): the
Enquiries `beforeValidate` hook rate-limits every genuine HTTP create
exactly once and no client-controlled header or field can exempt a
request (regression-tested at integration and HTTP level with the
former forged marker). `consumeRateLimit` rejects key material that
does not start with the bucket identity, protecting the globally unique
`keyHash`. The limiter is database-backed and find-then-update — not
fully atomic under high concurrency — and honours forwarded client-IP
headers only when `RATE_LIMIT_TRUST_PROXY_HEADERS=true` behind a known
trusted proxy. See `docs/development-setup.md` §11.

## Organisation Owner governance (2026-12-13 final correction)

There is exactly one permanent **Organisation Owner**: the account provisioned by `pnpm create:admin` at first setup, designated by the server-managed `isOrganisationOwner` attribute (never by email or display name, and never removable through the API). The Owner is a Super Administrator with additional protection:

- The Owner account **cannot be deleted, suspended, demoted or deactivated** by any authenticated actor, including the Owner themselves (assertDeletableUser, assertNotLastSuperAdminDemotion, assertNotLastActiveSuperAdminSuspension with `targetIsOwner`). The single exception is the trusted server-side boundary (no actor, `overrideAccess: true` scripts/test cleanup), which already holds database credentials and is unreachable from the public API.
- **No other administrator may modify the Owner account at all.** The Users `beforeChange` hook re-reads the actor from the database and refuses any update to the Owner by a non-owner actor; the designation can be granted only by trusted provisioning or the Owner when no owner exists, and a second designation is refused (`assertOrganisationOwnerDesignation`). The field is write-locked in the CMS (`update: () => false`).
- **Additional Super Administrators** are delegated, revocable administrators: the Owner can promote, demote, suspend, reactivate and delete them, and suspending one revokes their existing sessions immediately (AUTH-007 hooks). They retain normal super-admin user-management powers over non-owner accounts but can never touch the Owner.
- **Continuity:** while the Owner is active they satisfy the continuity requirement; the pre-existing last-active-super-admin guards (demotion/deletion/suspension) still protect the remaining additional Super Administrators from accidental lockout. Recovery from a lost owner remains a trusted operator procedure (database-level), never a public endpoint.
- **Administrator** remains the delegated operational role: no super-admin assignment, no super-admin account management, no self-escalation. Editor/Author/Enquiry Manager restrictions are unchanged.

Verified by unit tests (`tests/unit/access.spec.ts`), Local API integration tests (`tests/int/users-access.int.spec.ts`, including owner-protection attempts by an additional Super Administrator and by the Owner) and REST/GraphQL HTTP tests (`tests/int/http-authz.int.spec.ts`). First-owner provisioning remains `pnpm create:admin` (now stamps `isOrganisationOwner: true`; migration `20261213_172205_add_organisation_owner` adds the column, default `false`).
