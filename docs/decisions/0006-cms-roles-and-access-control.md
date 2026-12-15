# ADR-0006: CMS Roles and Server-Side Access Control (Stage 2A)

- **Status:** Accepted. Admin/super-admin boundary decided by the Founder/Project Owner on 2026-12-13 (see addendum below and `docs/access-control.md`)
- **Date:** 2026-12-11
- **Decision owner:** Founder / Project Owner (boundary decision); Main Engineering Agent (implementation)
- **Related requirements:** SRS §3, §4.10 (AUTH-001…007), §9.1, §10, §15.3, §17; Project Plan §12.1

## Context

Stage 2A implements CMS roles and server-side access control before any
content collections exist. The SRS names five roles but only partly specifies
the `admin` vs `super-admin` boundary: `admin` covers "approved technical and
operational administration" and "must not automatically imply unrestricted
access to every business record or security-sensitive setting" (§3.3), while
account/role management is listed under Super Administrator (§3.2).

## Decision

- Single `role` select on the Users collection (`super-admin`, `admin`,
  `editor`, `author`, `enquiry-manager`), required with no default; invalid
  or missing roles fail closed.
- Super Administrator: full user administration including assigning
  `super-admin`, subject to self-deletion and last-super-admin guards.
- Administrator (conservative interim boundary): may create/read/update/
  delete/unlock/suspend **non-super** accounts and assign any role except
  `super-admin`; cannot manage super-admin accounts at all.
- Editor/Author/Enquiry Manager: own-profile access only in this stage;
  `role` and `isActive` writes are stripped by field access, and collection
  hooks additionally reject unauthorised role changes by managers.
- Suspension is an `isActive` flag enforced at login and in every access
  helper (fail closed); removal is guarded deletion.
- First Super Administrator is provisioned only via the controlled
  `create:admin` script (plus Payload's empty-collection first-user path,
  constrained by hook to the Super Administrator role).

## Consequences

- Future collections import the helpers in `src/access/`; no parallel role
  logic. Publication rights stay ungranted until the content stage decides
  them (§3.4 separation).
- If the Founder decides user administration should be super-admin-only,
  the change is localised to `canManageUsers`/`canAssignRole` and the Users
  collection access functions.
- Audit history (CMS-013) remains outstanding and is scheduled with later
  stages; it is not claimed by this ADR.

## Addendum (2026-12-13 hardening)

Status of this ADR: implemented and merged via PR #4 (merge commit `0a95b27`). The admin/super-admin boundary is decided by the addenda below (DL-016/DL-017); the earlier pending-confirmation note in this addendum is superseded by Addendum 2. The deferred items noted in Consequences
are superseded as follows: publication rights were decided and
implemented with the content collections (editor/super-admin only, from
In Review for editors); audit history (CMS-013) is implemented via the
AuditLogs collection and hooks used by the content, navigation and
enquiry collections. HTTP/GraphQL authorization and stale-session
revocation after suspension are now verified by automated tests at the
HTTP boundary (`tests/int/http-authz.int.spec.ts`); see
`docs/access-control.md` (hardening update) and
`docs/verification-2026-12-13-hardening.md`.

## Addendum (2026-12-13 owner governance decision — supersedes the pending confirmation above)

The Founder/Project Owner has decided the boundary that was previously
awaiting confirmation:

- **Initial operating state:** the owner (Fortune Mbwana) is the first and
  initially sole Super Administrator, provisioned through `pnpm create:admin`.
  This is an operating state, not a permanent single-person restriction.
- **Multiple Super Administrators are supported.** A Super Administrator
  may create another Super Administrator, change an eligible user's role to
  Super Administrator, revoke that privilege from another account, and
  suspend/reactivate accounts. This supports delegation, extended absence,
  illness or incapacity, and emergency continuity. Authority derives from
  the securely managed role — no identity or email is hardcoded in code.
- **Administrator is the delegated, lower-privilege operational role** for
  assistants and operational support: it may manage approved content, media
  and non-super user accounts, but it cannot assign the Super Administrator
  role, manage Super Administrator accounts, or escalate its own privileges.
  Enforcement is server-side (`canAssignRole`, `canManageUserAccount`,
  collection/field access and hooks) across REST, GraphQL and the Local API.
- **Continuity safeguards:** guards refuse self-deletion, demotion, deletion
  or suspension of the last active Super Administrator, so the business
  cannot accidentally lock itself out. Suspending one of two (or more)
  Super Administrators remains allowed and revokes that account's sessions
  immediately (AUTH-007).
- No public administrator registration is introduced; first-account
  provisioning remains the controlled script above.

## Addendum 2 (2026-12-13 final governance correction: permanent Organisation Owner)

The 2026-12-13 decision above treated the founding owner as merely an initial operating state. The Project Owner has now clarified the permanent model, which supersedes that reading:

- There is exactly one permanent **Organisation Owner**, designated by the immutable, server-managed `isOrganisationOwner` attribute stamped by controlled first-owner provisioning (`pnpm create:admin`). The designation never derives from email/name/role and cannot be removed, transferred or duplicated through the API (`assertOrganisationOwnerDesignation`; field write-locked with `update: () => false`).
- The Owner account **cannot be deleted, suspended, demoted or deactivated by any authenticated actor**, and **no other administrator may modify it at all** (Users hooks re-read the actor from the database and refuse non-owner updates to the Owner). This is the recovery anchor: an additional Super Administrator leaving or being dismissed can never compromise the Owner access.
- **Additional Super Administrators are revocable delegates.** The Owner can promote, demote, suspend, reactivate and delete them (suspension revokes live sessions immediately); they retain normal super-admin powers over non-owner accounts. Last-active-super-admin guards still protect the remaining additional administrators from accidental lockout, and the active Owner satisfies organisational continuity.
- Roles are otherwise unchanged (Administrator/Editor/Author/Enquiry Manager), enforcement stays server-side across REST, GraphQL and Local API, and no public registration exists. Migration `20261213_172205_add_organisation_owner` adds the attribute (default `false`); existing deployments stamp the founding owner once via the trusted provisioning path. See `docs/access-control.md` (Organisation Owner governance).
