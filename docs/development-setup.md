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

# Start PostgreSQL + MinIO (S3-compatible storage, now works without Docker Hub auth)
docker compose --profile storage up -d

# Start PostgreSQL + LocalStack (S3-compatible storage, working alternative)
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

Open <http://localhost:3000>. The placeholder home page should appear. The CMS is at <http://localhost:3000/admin>.

## 6. Create the first administrator (Super Administrator)

Create the first administrator with the controlled script, **before** anyone else can reach the admin URL. Until a first user exists, Payload allows the first visitor to register through `/admin`; the Users hook requires that first account to be Super Administrator, but on any shared or deployed host the script must still run first so the window is never exposed (SRS §10.4). See `docs/access-control.md` for the full role model.

```powershell
$env:ADMIN_EMAIL = "your-email@example.com"
$env:ADMIN_PASSWORD = "a-long-unique-passphrase-of-12-plus-characters"
pnpm create:admin
Remove-Item Env:ADMIN_PASSWORD
```

The script creates a **Super Administrator**, refuses short passwords and existing emails, refuses to run once a Super Administrator already exists, and never prints the password. Further accounts are created inside the CMS by a signed-in Super Administrator (or an Administrator, for non-super roles). Then sign in at <http://localhost:3000/admin>.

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
- **MinIO image pull fails (Docker Hub rate limit):** The project now uses `elestio/minio:latest` which pulls without authentication. If issues persist, use LocalStack as a working alternative: ensure LocalStack S3 variables are uncommented in `.env` and run `docker compose --profile storage up -d`. MinIO is optional — without S3 storage, Payload uses local filesystem storage.

## 10. Known limits at this stage

- CMS roles and server-side access control are implemented (Stage 2A — see `docs/access-control.md`); content collections, publication workflow, navigation and media are not built yet, so Editor/Author/Enquiry Manager rights beyond own-profile access arrive with those stages.
- Media upload uses local filesystem by default. MinIO (S3-compatible) is available via `docker compose --profile storage up -d` using the `elestio/minio:latest` image (no Docker Hub auth required). LocalStack provides a working S3-compatible alternative via the same command and is used in CI testing. Production uses Cloudflare R2 via the S3-compatible storage plugin (see ADR-0002).
- The database schema is applied automatically in development. Controlled migrations are introduced before any production deployment.
- Production container build and deployment are not defined yet (see ADR-0003).
