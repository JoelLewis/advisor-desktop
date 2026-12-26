// The plain Playwright `test`, not ./fixtures: these cover the first visit, with the overlay up.
import { test, expect } from '@playwright/test'

test.describe('First-visit welcome overlay', () => {
  test('is modal: global shortcuts wait until it is dismissed', async ({ page }) => {
    await page.goto('/dashboard')

    const welcome = page.getByRole('dialog', { name: 'Welcome to Advisor Desktop' })
    await expect(welcome).toBeVisible({ timeout: 10_000 })

    // Ctrl+K must not open the command palette underneath the overlay.
    await page.keyboard.press('Control+k')
    await expect(welcome).toBeVisible()
    await expect(page.getByRole('dialog', { name: 'Command palette' })).toHaveCount(0)

    await welcome.getByRole('button', { name: 'Dive In' }).click()
    await expect(welcome).toBeHidden()

    await page.keyboard.press('Control+k')
    await expect(page.getByRole('dialog', { name: 'Command palette' })).toBeVisible()
  })

  test('Escape dismisses it, and it stays dismissed on reload', async ({ page }) => {
    await page.goto('/dashboard')

    const welcome = page.getByRole('dialog', { name: 'Welcome to Advisor Desktop' })
    await expect(welcome).toBeVisible({ timeout: 10_000 })

    await page.keyboard.press('Escape')
    await expect(welcome).toBeHidden()

    await page.reload()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 10_000 })
    await expect(welcome).toBeHidden()
  })
})
