/**
 * Environment access with explicit, readable failures.
 *
 * Values are read lazily so that `next build` and tooling that import the Payload
 * config do not need production secrets. A missing required value fails at the point of use
 * with a message that says what to set and where.
 */

export function requireEnv(name: string): string {
  const value = process.env[name]
  if (!value || value.trim() === '') {
    throw new Error(
      `Missing required environment variable ${name}. ` +
        `Copy .env.example to .env and set it (see docs/development-setup.md).`,
    )
  }
  return value
}

/** Public base URL of the site. Defaults to local development; never hard-code a domain. */
export function getServerUrl(): string {
  const url = process.env.NEXT_PUBLIC_SERVER_URL?.trim() || 'http://localhost:3000'
  return url.replace(/\/+$/, '')
}

/** True while `next build` is collecting page data, when runtime secrets may be absent. */
export function isBuildPhase(): boolean {
  return process.env.NEXT_PHASE === 'phase-production-build'
}

/** True when the configured public URL is HTTPS, so cookies must carry the Secure flag. */
export function isSecureDeployment(): boolean {
  return getServerUrl().toLowerCase().startsWith('https://')
}
