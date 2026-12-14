import { expect, test } from '@playwright/test'

/**
 * BR-10 HTTP-layer burst tests. The app runs with
 * RATE_LIMIT_TRUST_PROXY_HEADERS=true (playwright.config.ts), so each test
 * presents a unique forwarded client IP and exercises its own buckets.
 * Production only enables that switch behind a trusted proxy.
 */

const uniqueIp = (suffix: number) => {
  const n = Date.now() % 60_000
  return `203.0.${Math.floor(n / 250)}.${(n % 250) + suffix}`
}

const enquiryBody = (n: number) => ({
  name: `HTTP Rate Limit ${n}`,
  email: `http-rate-limit@example.test`,
  category: 'general',
  subject: `HTTP rate-limit probe ${n}`,
  message: 'Automated HTTP rate-limit probe. Ignore.',
})

async function fillContactForm(page: import('@playwright/test').Page, n: number) {
  await page.goto('/contact')
  await page.getByLabel(/Full name/).fill(`Contact Burst ${n}`)
  await page.getByLabel(/Email address/).fill('contact-burst@example.test')
  await page.getByLabel(/Area of interest/).selectOption('other')
  await page.getByLabel(/Subject/).fill(`Contact burst probe ${n}`)
  await page.getByLabel(/Message/).fill('Automated contact-form rate-limit probe.')
  await page.getByRole('button', { name: 'Send Enquiry' }).click()
}

test.describe('BR-10 HTTP rate limiting', () => {
  test('direct REST enquiry creation: five succeed, the sixth is 429', async ({ request }) => {
    const headers = { 'x-forwarded-for': uniqueIp(1) }
    for (let n = 1; n <= 5; n++) {
      const response = await request.post('/api/enquiries', {
        headers,
        data: enquiryBody(n),
      })
      expect(response.status(), `attempt ${n}`).toBe(201)
    }
    const throttled = await request.post('/api/enquiries', {
      headers,
      data: enquiryBody(6),
    })
    expect(throttled.status()).toBe(429)
    const body = await throttled.text()
    expect(body).toMatch(/too many attempts/i)
    expect(body).not.toContain('http-rate-limit@example.test')
  })

  test('forged x-uts-rate-limit-checked header does not bypass REST rate limiting', async ({
    request,
  }) => {
    // Regression (audit Major 1): this header used to exempt a create from
    // counting. External clients must never be able to set it to bypass.
    const headers = {
      'x-forwarded-for': uniqueIp(7),
      'x-uts-rate-limit-checked': '1',
    }
    for (let n = 1; n <= 5; n++) {
      const response = await request.post('/api/enquiries', {
        headers,
        data: enquiryBody(n),
      })
      expect(response.status(), `attempt ${n}`).toBe(201)
    }
    const throttled = await request.post('/api/enquiries', {
      headers,
      data: enquiryBody(6),
    })
    expect(throttled.status()).toBe(429)
  })

  test('HTTP login: ten attempts pass verification, the eleventh is 429 (missing account)', async ({
    request,
  }) => {
    // A missing account cannot be locked by Payload's native loginAttempts,
    // so this isolates the custom limiter at the HTTP boundary.
    const headers = { 'x-forwarded-for': uniqueIp(2) }
    const email = `http-login-missing-${Date.now()}@example.test`
    for (let n = 1; n <= 10; n++) {
      const response = await request.post('/api/users/login', {
        headers,
        data: { email, password: 'wrong-password-123' },
      })
      expect(response.status(), `attempt ${n}`).toBe(401)
    }
    const throttled = await request.post('/api/users/login', {
      headers,
      data: { email, password: 'wrong-password-123' },
    })
    expect(throttled.status()).toBe(429)
    expect(await throttled.text()).not.toContain(email)
  })

  test('contact server action: five submissions succeed, the sixth is rate limited', async ({
    browser,
  }) => {
    test.setTimeout(180_000)
    const context = await browser.newContext({
      extraHTTPHeaders: { 'x-forwarded-for': uniqueIp(3) },
    })
    const page = await context.newPage()
    try {
      for (let n = 1; n <= 5; n++) {
        await fillContactForm(page, n)
        await expect(
          page.getByText(
            'Thank you for contacting Urodin Tech Systems. Your enquiry has been received.',
          ),
        ).toBeVisible({ timeout: 30_000 })
      }
      await fillContactForm(page, 6)
      await expect(page.getByText(/too many submission attempts/i)).toBeVisible({
        timeout: 15_000,
      })
    } finally {
      await context.close()
    }
  })
})
