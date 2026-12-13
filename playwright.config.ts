import { defineConfig, devices } from '@playwright/test'
import 'dotenv/config'

const baseURL = process.env.E2E_BASE_URL ?? 'http://localhost:3001'

// Inherit the current environment for the app process, plus the documented
// trusted-proxy switch so per-test forwarded IPs exercise distinct buckets.
// Production deployments only set this when a trusted proxy strips/sets
// these headers (see docs/development-setup.md).
const appEnv = Object.fromEntries(
  Object.entries(process.env).filter(
    (entry): entry is [string, string] => typeof entry[1] === 'string',
  ),
)

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: process.env.CI ? 'pnpm start' : 'pnpm dev',
    env: { ...appEnv, RATE_LIMIT_TRUST_PROXY_HEADERS: 'true' },
    reuseExistingServer: !process.env.CI,
    url: baseURL,
    timeout: 120000,
  },
})
