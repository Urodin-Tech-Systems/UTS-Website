# Development Setup (Windows)

Local development uses Docker only for PostgreSQL. The application itself runs directly on your machine with Node.js and pnpm, which keeps rebuilds fast. No paid service or external account is needed.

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

`.env` is ignored by Git. Never commit it, paste it into chat, or reuse its values anywhere else.

## 4. Start the database

```powershell
docker compose up -d
docker compose ps
```

The `db` service should show as `healthy`. PostgreSQL listens on `127.0.0.1:5432` only.

## 5. Install and run

```powershell
pnpm install
pnpm dev
```

Open <http://localhost:3000>. The placeholder home page should appear. The CMS is at <http://localhost:3000/admin>.

## 6. Create the first administrator

Create the administrator with the controlled script, **before** anyone else can reach the admin URL. Until a first user exists, Payload allows the first visitor to register as administrator through `/admin`. This is acceptable only on your own machine.

```powershell
$env:ADMIN_EMAIL = "your-email@example.com"
$env:ADMIN_PASSWORD = "a-long-unique-passphrase-of-12-plus-characters"
pnpm create:admin
Remove-Item Env:ADMIN_PASSWORD
```

The script refuses short passwords and existing emails, and never prints the password. Then sign in at <http://localhost:3000/admin>.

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

| Task                            | Command                                          |
| ------------------------------- | ------------------------------------------------ |
| Stop the database               | `docker compose stop`                            |
| Start it again                  | `docker compose up -d`                           |
| Wipe all local data             | `docker compose down -v` (destroys the database) |
| Regenerate Payload types        | `pnpm generate:types`                            |
| Regenerate the admin import map | `pnpm generate:importmap`                        |
| Format all files                | `pnpm format`                                    |

Run `pnpm generate:types` and `pnpm generate:importmap` after changing collections, globals or custom admin components, and commit the results.

## 9. Troubleshooting

- **Port 5432 already in use:** another PostgreSQL is running. Stop it, or change the host port in `docker-compose.yml` and in `DATABASE_URL`.
- **Authentication failed for user:** the database volume keeps the password it was first created with. If you changed `POSTGRES_PASSWORD` afterwards, run `docker compose down -v` and start again, or restore the original password.
- **`Missing required environment variable`:** `.env` is missing or incomplete. Compare it with `.env.example`.
- **Line-ending warnings:** harmless. `.gitattributes` controls line endings.
- **Files saved with a BOM:** in VS Code the status bar must show `UTF-8` (not `UTF-8 with BOM`). `.editorconfig` expects plain UTF-8.

## 10. Known limits at this stage

- Roles and fine-grained access control arrive in the CMS phase. Only the default Payload access rules apply now (anonymous access is denied).
- Media upload and object storage are not configured yet (see ADR-0002).
- The database schema is applied automatically in development. Controlled migrations are introduced before any production deployment.
- Production container build and deployment are not defined yet (see ADR-0003).
