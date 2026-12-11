import type { CollectionConfig } from 'payload'

import { isSecureDeployment } from '../lib/env'

/**
 * CMS administrator identities. Foundation stage only: roles and access policies are
 * introduced in the CMS phase (SRS §3, §10). Payload's default access applies until then,
 * which denies unauthenticated reads and writes.
 */
export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
  },
  auth: {
    // Session cookie is HttpOnly by default. Secure follows the configured public URL,
    // so HTTPS deployments are always Secure while local HTTP development still works.
    cookies: {
      secure: isSecureDeployment(),
      sameSite: 'Lax',
    },
  },
  fields: [],
}
