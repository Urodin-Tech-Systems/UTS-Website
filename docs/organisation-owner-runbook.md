# Organisation Owner runbook — establishing and managing the permanent Owner

## Current status (2026-12-15)

- Implementation complete and merged into `main` via PR #4 (merge commit
  `0a95b27`, 2026-12-14): `pnpm provision:owner`, `pnpm reset:owner-password`,
  CMS Owner identification (Users list column and form banner), and
  server-side enforcement are in place and covered by
  `tests/int/owner-provisioning.int.spec.ts` and
  `tests/int/http-authz.int.spec.ts` (12/12 HTTP authorisation).
- Local development: completed. The existing local development Super
  Administrator account was designated as the Organisation Owner using the
  designation path in §1/`pnpm provision:owner` (an existing account was
  designated; no new account was created for this), verified in the CMS.
  Exactly one Owner was confirmed and the `organisation-owner.provisioned`
  audit record was written. The account email, identifiers and credentials
  are not recorded in this repository.
- Production: pending. No production database exists yet. At launch, run
  the same operator procedure against the production database (§1) before
  the admin URL is reachable; the local designation does not carry over.
- Scripts behave as follows: `pnpm provision:owner` designates an existing
  account, or provisions a new one when no Owner exists, and refuses if an
  Owner already exists. `pnpm reset:owner-password` resets the existing
  Owner's password only; it cannot create, transfer or replace ownership.

This is the operational answer to "how do I make my permanent Organisation
Owner account, and manage everyone else around it?" Read this page; you do
not need to read code.

## The model in one paragraph

There is exactly **one** permanent **Organisation Owner**: a Super
Administrator account carrying the protected `isOrganisationOwner` flag.
The Owner can never be deleted, suspended, demoted, modified by another
administrator, or replaced — through the CMS, REST or GraphQL. Additional
**Super Administrators** are delegated administrators the Owner appoints and
can later demote, suspend or remove. Administrators (the next role down)
can manage everyday users but can never create or manage Super
Administrators, and nobody can escalate their own role.

## Why there is no Owner checkbox in the CMS (root cause)

When the Owner checkbox was missing from the CMS, it was not a cosmetic
glitch. Payload hides a field from a form when the signed-in user has no
write access to it, and the Owner flag's field access is deliberately:

- `create`: only trusted provisioning (no signed-in user) or an existing
  Owner — so a Super Administrator creating a user never sees it.
- `update`: **nobody** (`() => false`) — so editing any user never shows an
  editable Owner control.
- Server hooks then refuse designation/removal by anyone except trusted
  provisioning (or the Owner for a no-op), exactly one Owner may exist, and
  the designation can never be removed.

Two traps followed. First, Payload's built-in _first user_ registration
(the form shown when the users table is empty) creates a Super
Administrator but **never stamps the Owner flag** — so a deployment could
end up with a Super Administrator and no Owner, with no CMS path to fix it
(`create:admin` also refuses to run once any Super Administrator exists).
Second, if the account created as Owner at bootstrap is later deleted
through the trusted server-side boundary, the flag goes with the row and
the system returns to the "no Owner" state — again with no CMS path back.

The fix keeps the security boundary (an editable checkbox would let any
Super Administrator mint or seize ownership) and completes the workflow
around it:

1. **Trusted one-time provisioning** (`pnpm provision:owner`, see below)
   creates the Owner, or designates an existing account, when — and only
   when — no Owner exists yet. It requires an explicit confirmation value,
   writes an audit record, and is unreachable from the CMS/API.
2. **The CMS now identifies the Owner unmistakably**: the Users list shows
   an _Organisation Owner_ column, and every user form opens with a banner
   stating whether that account is "★ Organisation Owner (permanent,
   protected account)" or "not the Organisation Owner", and where
   designation actually happens. This is display only; server-side access
   control and hooks remain the enforcement.
3. **Trusted password recovery** (`pnpm reset:owner-password`) resets the
   existing Owner's password when access is lost, without ever transferring
   ownership (see sections 7-8 below).

## 1. How do I create my permanent Organisation Owner account?

Use the controlled provisioning command once, from an operator shell that
can reach the deployment's database (local machine for local dev; the
server/CI shell with production `DATABASE_URL` for production). Two cases:

**Account does not exist yet — provision it as Owner:**

```powershell
$env:OWNER_EMAIL = "you@example.com"
$env:OWNER_PASSWORD = "a-long-unique-passphrase"   # at least 12 characters
$env:OWNER_NAME = "Your Name"                      # optional
$env:OWNER_PROVISIONING_CONFIRM = "PROVISION_ORGANISATION_OWNER"
pnpm provision:owner
Remove-Item Env:OWNER_PASSWORD
```

**Account already exists (e.g. you registered it in the CMS earlier) —
designate it, no password needed:**

```powershell
$env:OWNER_EMAIL = "you@example.com"
$env:OWNER_PROVISIONING_CONFIRM = "PROVISION_ORGANISATION_OWNER"
pnpm provision:owner
```

Designation makes the account an active Super Administrator and Owner in
one step. The command refuses to run without the confirmation value, and
refuses if an Owner already exists (there is no transfer/replacement).

Fresh deployments can alternatively use `pnpm create:admin`
(`ADMIN_EMAIL`/`ADMIN_PASSWORD`) before anyone else can reach the admin
URL; it provisions the Owner directly. Do not use Payload's first-user
registration form for the Owner — it creates a Super Administrator without
the Owner flag (see above); if that already happened, use
`pnpm provision:owner` to designate that account.

## 2. Do I use my existing personal email?

Yes — use the email you will actually sign in with and can keep access to
(for example your personal or company mailbox). Ownership is **not**
derived from the email address or your name; it is the protected flag set
by provisioning on that one account. Nothing about you is hard-coded in
the source: the email is supplied at provisioning time via environment
variables and never stored in the repository. Use a unique, long password
you do not reuse elsewhere, and keep a copy in your password manager.

## 3. I already have a Super Administrator account — can it become the Owner?

Yes, safely. Run the "designate" form of `pnpm provision:owner` above with
that account's email (no password needed). It becomes the Owner (active
Super Administrator, flag set) and an audit record
`organisation-owner.provisioned` is written. This is precisely the
recovery path for an account created through Payload first-user
registration before owner designation existed.

## 4. My account was deleted — how do I recreate it?

If the account was deleted, nothing stale remains: the Owner flag lived
only on that user row, so with the row gone there is no Owner and no
dangling owner reference. Recreate it with the "account does not exist
yet" form in section 1 (email + new password + confirmation). The
recreated account is a brand-new Owner account; the old password does not
carry over.

## 5. Where can I see that an account is the Organisation Owner?

- **CMS → Users list**: the _Organisation Owner_ column is ticked only for
  the one Owner account (columns shown by default: email, name, role,
  active, Organisation Owner).
- **CMS → Users → open any account**: a banner at the top of the form says
  "★ Organisation Owner (permanent, protected account)" for the Owner, or
  "This account is not the Organisation Owner…" (adding "— it is an
  additional (delegated) Super Administrator" when role = Super
  Administrator) for everyone else. The Owner flag field itself is shown
  read-only with an explanation; it is intentionally not editable.
- **Your own profile**: sign in as the Owner and open your profile under
  Users — the same banner identifies you and the read-only flag is ticked.

## 6. How do I appoint and remove additional Super Administrators?

All in the CMS while signed in (Owner for full control; a Super
Administrator may also manage non-Owner accounts, but only the Owner
should be treated as the authority over delegates):

1. **Appoint**: CMS → Users → Create New. Set email, password, name and
   _Role_ = **Super Administrator**. (Administrators cannot do this step —
   they cannot assign the Super Administrator role.)
2. **Suspend a delegate**: Users → open the account → untick _Active_ →
   Save. Their login and existing sessions stop working immediately.
3. **Reactivate**: tick _Active_ again → Save.
4. **Demote**: Users → open the account → set _Role_ to a lower role →
   Save.
5. **Remove**: Users → select the account → Delete (you cannot delete
   yourself; the last active Super Administrator is protected from
   demotion/suspension/deletion).

None of these operations can be performed **on** the Owner account by
anyone — including the Owner themselves (demote/suspend/delete are refused
server-side; verified over REST and GraphQL in
`tests/int/http-authz.int.spec.ts`).

## 7. What if I lose access to the Owner account?

Ownership itself cannot be lost through the CMS. Handle the specific
failure:

- **Forgot password, email delivery works**: use Payload's standard
  _Forgot password_ flow on the CMS login screen. It changes only the
  password.
- **Forgot password, no email delivery**: an operator with server/database
  access runs the trusted reset (password only, ownership unchanged):

  ```powershell
  $env:OWNER_EMAIL = "you@example.com"
  $env:OWNER_NEW_PASSWORD = "a-new-long-unique-passphrase"
  $env:OWNER_RESET_CONFIRM = "RESET_ORGANISATION_OWNER_PASSWORD"
  pnpm reset:owner-password
  Remove-Item Env:OWNER_NEW_PASSWORD
  ```

- **Suspended?** The Owner cannot be suspended (server refuses), by anyone.
- **Deleted?** Only the trusted server-side boundary (database-credential
  holder, e.g. provisioning/test cleanup) can delete the Owner row. If
  that ever happens, the system is back to "no Owner" and section 4
  recreates it.

## 8. How is recovery prevented from becoming a takeover?

`pnpm reset:owner-password` refuses unless **exactly one** Owner exists
and the target email **is that Owner's email**; it needs the explicit
confirmation value, runs only in an operator shell with database
credentials, is not exposed over REST/GraphQL/CMS, and writes an
`organisation-owner.password-reset` audit record. Another administrator —
Super Administrator or otherwise — has no path to invoke it, to designate
themselves, or to cast themselves as Owner. Their only route to Owner
status would be compromising the server operator's shell/database access,
which is already full compromise of the deployment; protect those
credentials accordingly (they are the root of trust for bootstrap).

## Verification

- Local API: `tests/int/owner-provisioning.int.spec.ts` — provisioning
  confirmation/short-password refusals, non-owner designation attempts,
  designate-existing, second-provisioning refusal, Owner protection,
  delegate management, create-from-scratch after trusted deletion, and
  password-reset recovery boundaries.
- HTTP (real JWTs, production server): `tests/int/http-authz.int.spec.ts`
  — Owner protection and delegate management over REST + GraphQL,
  flag-smuggling refusal, stale-session revocation.
- Guards/audit units: `tests/unit/access.spec.ts`, `tests/unit/audit.spec.ts`.
