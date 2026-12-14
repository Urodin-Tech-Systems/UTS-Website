import { expect, test } from '@playwright/test'

test.describe('Foundation smoke', () => {
  test('home page renders the hero heading and approved tagline', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/Urodin Tech Systems/)
    await expect(page.locator('h1')).toHaveText(
      'Technology that works around the way your business operates.',
    )
    await expect(
      page.getByText('Innovating Tomorrow. Empowering Business Today.').first(),
    ).toBeVisible()
    await expect(page.getByRole('link', { name: 'Explore Our Services' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'View Our Products' })).toBeVisible()
  })

  test('primary navigation uses Projects and never Work or Smart POS', async ({ page }) => {
    await page.goto('/')
    await expect(
      page.getByRole('navigation', { name: 'Primary' }).getByText('Projects'),
    ).toBeVisible()
    await expect(page.getByText('Smart POS')).toHaveCount(0)
    await expect(page.getByText('Merchant Inventory')).toHaveCount(0)
  })

  test('key public routes render their approved headings', async ({ page }) => {
    const routes: Array<[string, string]> = [
      ['/services', 'Technology Services'],
      ['/products', 'UTS Products'],
      ['/projects', 'Projects & References'],
      ['/about', 'About Urodin Tech Systems'],
      ['/insights', 'Insights & Updates'],
      ['/contact', 'Contact UTS'],
    ]
    for (const [path, heading] of routes) {
      await page.goto(path)
      await expect(page.locator('h1')).toHaveText(heading)
    }
  })

  test('insights shows the approved empty state when nothing is published', async ({ page }) => {
    await page.goto('/insights')
    await expect(page.getByText('More insights are on the way.')).toBeVisible()
  })

  test('contact form rejects an empty submission', async ({ page }) => {
    await page.goto('/contact')
    await page.getByRole('button', { name: 'Send Enquiry' }).click()
    await expect(page.locator('h1')).toHaveText('Contact UTS')
    await expect(page.getByLabel(/Full name/)).toBeFocused()
  })

  test('contact form shows server-confirmed success for a valid enquiry', async ({ page }) => {
    await page.goto('/contact')
    await page.getByLabel(/Full name/).fill('Playwright Tester')
    await page.getByLabel(/Email address/).fill('tester@example.com')
    await page.getByLabel(/Area of interest/).selectOption('other')
    await page.getByLabel(/Subject/).fill('Website enquiry (automated test)')
    await page
      .getByLabel(/Message/)
      .fill('This is an automated end-to-end test enquiry. Please ignore it.')
    await page.getByRole('button', { name: 'Send Enquiry' }).click()
    await expect(
      page.getByText(
        'Thank you for contacting Urodin Tech Systems. Your enquiry has been received.',
      ),
    ).toBeVisible({ timeout: 30000 })
  })

  test('home page is not indexable before launch', async ({ page }) => {
    await page.goto('/')
    const robots = page.locator('meta[name="robots"]')
    await expect(robots).toHaveAttribute('content', /noindex/)
  })

  test('CMS admin responds', async ({ page }) => {
    const response = await page.goto('/admin')
    expect(response?.ok()).toBe(true)
  })

  test('unauthenticated REST access to users is refused', async ({ request }) => {
    const response = await request.get('/api/users')
    expect([401, 403]).toContain(response.status())
  })
})
