import { expect, test } from '@playwright/test'

test.describe('Foundation smoke', () => {
  test('home page renders the company name and tagline', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/Urodin Tech Systems/)
    await expect(page.locator('h1')).toHaveText('Urodin Tech Systems')
    await expect(page.getByText('Innovating Tomorrow, Empowering Business Today!!!!')).toBeVisible()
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
