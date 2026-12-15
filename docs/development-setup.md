# Development Setup (Windows)

Local development uses Docker for PostgreSQL and optionally MinIO or LocalStack (S3-compatible storage). The application itself runs directly on your machine with Node.js and pnpm, which keeps rebuilds fast. No paid service or external account is needed.

**Note on S3-compatible storage:** MinIO is the preferred local S3-compatible storage and now works using the publicly available `elestio/minio:latest` image (no Docker Hub authentication required). LocalStack provides a working alternative that is also configured and tested. Both use the `storage` profile in Docker Compose.

## 1. Prerequisites

| Tool           | Requirement                                        | Check              |
| -------------- | -------------------------------------------------- | ------------------ |
| Git            | Current release                                    | `git --version`    |
| Node.js        | **22.23.5 or newer 22.x**, or **24.22.3 or newer** | `node -v`          |
| Docker Desktop | Running, with the WSL 2 backend                    | `docker --version` |
| VS Code        | Optional but recommended                           | `code --version`   |

If Node.js is older than the requirement, install a current LTS release (for example `winget install OpenJS.NodeJS.LTS`) and open a new terminal.

## 2. Get the code and enable pnpm

```powershell
cd <your-project-directory>
git pull
corepack enable
pnpm -v
```

`pnpm -v` must print `10.34.9`. The version is pinned in `package.json` (`packageManager`).

If `corepack enable` reports a permissions error, run PowerShell as Administrator once for that command, or use `npm install -g pnpm@10.34.9` instead.

## 3. Create your local environment file

```powershell
Copy-Item .env.example .env
```

Edit `.env` in VS Code:

1. Choose your own `POSTGRES_PASSWORD` (letters and digits only) and use the same value inside `DATABASE_URL`.
2. Replace `PAYLOAD_SECRET` with a random value. Generate one with:

```powershell
$b = New-Object byte[] 48
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
[Convert]::ToBase64String($b)
```

3. **Optional - S3-compatible storage (MinIO or LocalStack):** Uncomment the S3 variables in `.env` to enable S3-compatible storage.
   - **MinIO (now working without Docker Hub auth):** Uncomment `MINIO_ROOT_USER`, `MINIO_ROOT_PASSWORD`, `S3_ENDPOINT=http://localhost:9000`, `S3_BUCKET`, etc. Uses `elestio/minio:latest` image which pulls without authentication.
   - **LocalStack (working alternative):** Uncomment `S3_ENDPOINT=http://localhost:4566`, `S3_BUCKET=uts-website-media`, `S3_ACCESS_KEY_ID=test`, `S3_SECRET_ACCESS_KEY=test`, `S3_REGION=us-east-1`, `S3_FORCE_PATH_STYLE=true`. LocalStack is configured in docker-compose.yml and tested in CI.

`.env` is ignored by Git. Never commit it, paste it into chat, or reuse its values anywhere else.

## 4. Start the database (and optionally S3-compatible storage)

```powershell
# Start PostgreSQL only (default)
docker compose up -d

# Start PostgreSQL + both local S3 services (MinIO and LocalStack are both
# in the storage profile; select one via S3_ENDPOINT in .env)
docker compose --profile storage up -d

docker compose ps
```

The `db` service should show as `healthy`. PostgreSQL listens on `127.0.0.1:5432` only.

If using **MinIO**: MinIO listens on `127.0.0.1:9000` (API) and `127.0.0.1:9001` (Console). Uses `elestio/minio:latest` image which pulls without authentication.

If using **LocalStack**: LocalStack S3 API listens on `127.0.0.1:4566`. LocalStack does not have a separate console port; use the API endpoint for S3 operations.

## 5. Install and run

```powershell
pnpm install
pnpm dev
```

Open <http://localhost:3000>. The public home page should appear. The CMS is at <http://localhost:3000/admin>.

## 6. Create the first administrator (Super Administrator)

Create the first administrator with the controlled script, **before** anyone else can reach the admin URL. Until a first user exists, Payload allows the first visitor to register through `/admin`; the Users hook requires that first account to be Super Administrator, but on any shared or deployed host the script must still run first so the window is never exposed (SRS Â§10.4). See `docs/access-control.md` for the full role model.

```powershell
$env:ADMIN_EMAIL = "your-email@example.com"
$env:ADMIN_PASSWORD = "a-long-unique-passphrase-of-12-plus-characters"
pnpm create:admin
Remove-Item Env:ADMIN_PASSWORD
```

The script creates a **Super Administrator** and stamps it as the Organisation Owner (isOrganisationOwner: true), refuses short passwords and existing emails, refuses to run once a Super Administrator already exists, and never prints the password. Further accounts are created inside the CMS by a signed-in Super Administrator (or an Administrator, for non-super roles). Then sign in at <http://localhost:3000/admin>.

**Appointing additional Super Administrators (2026-12-13 governance decisions).** `create:admin` provisions the permanent **Organisation Owner** â€” the single protected account (flagged `isOrganisationOwner`, also a Super Administrator) that can never be deleted, suspended, demoted or modified by any other administrator, and whose designation cannot be removed or duplicated. Additional Super Administrators are revocable delegates: the Owner (or another Super Administrator, for non-owner accounts) can create/appoint them in the CMS (`/admin` locally; `/admin` on the deployed domain in production), and the Owner can demote, suspend, reactivate or delete them. An Administrator (delegated operational role) cannot assign the Super Administrator role or manage Super Administrator accounts. Guards refuse self-deletion and demotion/deletion/suspension of the last active Super Administrator. No public registration exists, and no script change is needed to appoint additional Super Administrators â€” do not reuse `create:admin` for this, as it correctly refuses to run once a Super Administrator exists. For an existing deployment whose first account predates the owner flag, stamp it once through the trusted local provisioning path (pnpm provision:owner with OWNER_EMAIL and OWNER_PROVISIONING_CONFIRM=PROVISION_ORGANISATION_OWNER, operator database access only; see docs/organisation-owner-runbook.md for the full workflow, CMS identification, delegate management and password recovery), then verify in the CMS that the flag is set; never expose this as a public endpoint.

**Business email variables.** Enquiry notifications use the optional `EMAIL_*` / `SMTP_*` variables in `.env.example` and stay disabled (safe no-op) until a verified domain and provider exist; enquiries are always stored in the database first. See `docs/business-email-readiness.md` for the architecture and DNS checklist.

## 7. Verification commands

```powershell
pnpm typecheck
pnpm lint
pnpm format:check
pnpm test        # unit + integration; the database must be running
pnpm build       # production build; needs no secrets
```

End-to-end tests need a browser one-time install:

```powershell
pnpm exec playwright install chromium
pnpm test:e2e
```

## 8. Everyday operations

| Task                            | Command                                                         |
| ------------------------------- | --------------------------------------------------------------- |
| Stop the database               | `docker compose stop`                                           |
| Start it again                  | `docker compose up -d`                                          |
| Start with MinIO                | `docker compose --profile storage up -d`                        |
| Start with LocalStack           | `docker compose --profile storage up -d`                        |
| Wipe all local data             | `docker compose down -v` (destroys the database & storage data) |
| Regenerate Payload types        | `pnpm generate:types`                                           |
| Regenerate the admin import map | `pnpm generate:importmap`                                       |
| Format all files                | `pnpm format`                                                   |

Run `pnpm generate:types` and `pnpm generate:importmap` after changing collections, globals or custom admin components, and commit the results.

## 9. Troubleshooting

- **Port 5432 already in use:** another PostgreSQL is running. Stop it, or change the host port in `docker-compose.yml` and in `DATABASE_URL`.
- **Port 9000/9001 already in use:** another MinIO or service is using these ports. Stop it or change ports in `docker-compose.yml` and `.env`.
- **Port 4566 already in use:** another LocalStack or service is using this port. Stop it or change ports in `docker-compose.yml` and `.env`.
- **Authentication failed for user:** the database volume keeps the password it was first created with. If you changed `POSTGRES_PASSWORD` afterwards, run `docker compose down -v` and start again, or restore the original password.
- **`Missing required environment variable`:** `.env` is missing or incomplete. Compare it with `.env.example`.
- **Line-ending warnings:** harmless. `.gitattributes` controls line endings.
- **Files saved with a BOM:** in VS Code the status bar must show `UTF-8` (not `UTF-8 with BOM`). `.editorconfig` expects plain UTF-8.
- **MinIO image pull fails (Docker Hub rate limit):** The project now uses `elestio/minio:latest` which pulls without authentication. If issues persist, use LocalStack as a working alternative: ensure LocalStack S3 variables are uncommented in `.env` and run `docker compose --profile storage up -d`. MinIO is optional â€” without S3 storage, Payload uses local filesystem storage.

## 10. Current implementation status and known limits

Development is complete and merged into `main` (PR #4, merge commit
`0a95b27`, 2026-12-14). The following replaces earlier stage-by-stage
limitations that are no longer current:

- CMS roles and server-side access control, content collections, the
  four-state editorial workflow, CMS-driven navigation, media and
  enquiries are implemented and covered by unit, integration, HTTP and
  E2E tests (see `docs/access-control.md`). This supersedes the former
  "not built yet" bullets for this section.
- Media upload uses the Payload S3-compatible storage plugin when the
  `S3_*` variables are set, and local filesystem storage otherwise. The
  `storage` Compose profile starts both MinIO and LocalStack; configure
  exactly one of them in `.env` (`S3_ENDPOINT` port 9000 for MinIO, 4566
  for LocalStack). Production object storage (Cloudflare R2 candidate,
  ADR-0002) is not provisioned yet.
- The database schema is pushed automatically only in development/test.
  Controlled migrations exist in `src/migrations/` and were verified on
  a clean database; production must run them explicitly (section 11).
- Production container build and deployment are not defined yet
  (ADR-0003), and no deployment has been performed. The `noindex` launch
  gate remains in place.
- CMS login and administration acceptance testing was completed locally
  (2026-12-13). It must be repeated against the production environment
  at launch; that production step remains outstanding.
- Known limiter limitation: rate-limit consuming is find-then-update,
  not fully atomic under high concurrency (see section 11).

## 11. Production path, Owner provisioning and HTTP test notes

- CMS roles/access control, content collections, four-state editorial
  workflow, CMS-driven navigation, media (S3-compatible) and enquiries are
  implemented and covered by unit, integration, HTTP and E2E tests. See
  `docs/access-control.md`, `docs/baseline-review.md` (hardening
  reconciliation) `docs/verification-2026-12-13-hardening.md` (historical snapshot) and
  `docs/verification-2026-12-13-final-acceptance.md` §11 (final close-out).
- **CMS administration route:** local `http://localhost:3000/admin`
  (or the configured dev port); deployed: `/admin` on the configured
  domain. There is no public administrator registration.
- **Production database path:** schema push is development/test only
  (`push: false` when `NODE_ENV=production`). For a clean production
  database run migrations explicitly, e.g.
  `pnpm payload migrate` with `NODE_ENV=production` and the target
  `DATABASE_URL` set, then verify tables exist before starting the app.
- **First Super Administrator (operator procedure):** set `ADMIN_EMAIL`
  and `ADMIN_PASSWORD` (minimum 12 characters) in the operator shell only,
  run `pnpm create:admin`, then remove the variables
  (`Remove-Item Env:ADMIN_PASSWORD`). The script refuses duplicates and
  refuses to run once a Super Administrator exists. Never commit
  credentials or print them. Full CMS login acceptance testing was
  completed locally; repeat it in production at launch. On a fresh
  database `pnpm create:admin` also stamps the Organisation Owner
  designation. No production credentials are configured by this repository.
- **HTTP authorization tests** require a running production server:
  set `E2E_BASE_URL` (e.g. `http://localhost:3001`), start `pnpm start`
  on that port, then run
  `pnpm exec vitest run tests/int/http-authz.int.spec.ts`.
  Without `E2E_BASE_URL` the suite skips locally; CI provides the server
  in an explicit step so the security tests cannot pass by skipping.
- **Rate-limit client IP / trusted proxy headers
  (`RATE_LIMIT_TRUST_PROXY_HEADERS`):** The database-backed limiter
  (BR-10) keys the enquiry and login buckets partly by client IP.
  Forwarded headers (`CF-Connecting-IP`, `X-Forwarded-For`, `X-Real-IP`)
  are spoofable by any direct client, so they are honoured **only** when
  `RATE_LIMIT_TRUST_PROXY_HEADERS=true`:
  - **Unset (default):** forwarded headers are ignored and every client
    shares the single `direct` IP bucket. Per-IP limits then bind
    globally â€” a burst from one visitor can throttle unrelated visitors
    submitting enquiries (5 per 10 minutes) until the window resets.
    Per-(client, contact) and per-(client, login-email) hashed keys
    still apply on top.
  - **Enabled (`true`):** permitted **only** when the deployment is
    behind a known, trusted proxy that supplies trustworthy client-IP
    headers and overwrites/strips client-supplied forwarding headers.
    Before enabling, the operator must establish that trusted proxy
    configuration (e.g. Cloudflare in front of the origin, origin only
    reachable through it). Never enable this for a directly exposed
    origin, and never trust arbitrary forwarded headers.
  - The automated HTTP/E2E burst tests set this variable locally so each
    test can present a unique client IP; that is test-only configuration
    and not a production recommendation.
  - Known limiter limitation: consuming is find-then-update, not fully
    atomic under high concurrency (racing increments can be lost). A
    future atomic PostgreSQL increment is the planned remedy; do not
    rely on exact counts under heavy concurrent load.
