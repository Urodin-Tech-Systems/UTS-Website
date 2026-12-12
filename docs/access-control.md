# CMS Access Control (Stage 2A)

Authority: SRS §3 (user classes), §4.10 (AUTH-001…007), §10 (authentication &
authorization), §15.3 (administrative security), §17 (security tests).
Implementation: `src/access/` (roles, helpers, guards) and
`src/collections/Users.ts`. Future content/enquiry/media collections must reuse
these helpers; they must not invent parallel role checks.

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

## Open decisions for the Founder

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
