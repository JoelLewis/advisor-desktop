import { test, expect } from './fixtures'

test.describe('Command palette', () => {
  test('Ctrl+K opens command palette', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 10_000 })

    await page.keyboard.press('Control+k')

    const palette = page.getByRole('dialog', { name: 'Command palette' })
    await expect(palette).toBeVisible()

    const input = palette.getByRole('combobox', { name: 'Search' })
    await expect(input).toBeFocused()
    await input.fill('John')
    await expect(palette.getByRole('option').first()).toBeVisible({ timeout: 10_000 })

    await page.keyboard.press('Escape')
    await expect(palette).toBeHidden()
  })

  test('navigating to a client from search', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 10_000 })

    await page.keyboard.press('Control+k')
    const palette = page.getByRole('dialog', { name: 'Command palette' })
    await palette.getByRole('combobox', { name: 'Search' }).fill('Robert')

    const firstResult = palette.getByRole('option').first()
    await expect(firstResult).toBeVisible({ timeout: 10_000 })
    await firstResult.click()

    await expect(palette).toBeHidden()
    await expect(page).not.toHaveURL(/\/dashboard$/)
  })
})
