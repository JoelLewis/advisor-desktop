import { test, expect } from './fixtures'

test.describe('AI panel interaction', () => {
  test('AI panel opens and shows suggested prompts', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 10_000 })

    await page.getByRole('button', { name: 'Toggle AI assistant' }).click()

    const panel = page.getByRole('complementary').filter({ has: page.getByRole('button', { name: 'Close panel' }) })
    await expect(panel).toBeVisible()
    await expect(panel.getByText('How can I help?')).toBeVisible({ timeout: 10_000 })
    // Suggested prompts are the buttons under the greeting; at least one must render.
    await expect(panel.getByRole('button').filter({ hasText: /\w+ \w+ \w+/ }).first()).toBeVisible()

    await panel.getByRole('button', { name: 'Close panel' }).click()
    await expect(panel).toBeHidden()
  })

  test('Ctrl+J toggles the AI panel', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 10_000 })

    const closeButton = page.getByRole('button', { name: 'Close panel' })
    await page.keyboard.press('Control+j')
    await expect(closeButton).toBeVisible()
    await page.keyboard.press('Control+j')
    await expect(closeButton).toBeHidden()
  })

  test('dashboard renders without console errors', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))

    await page.goto('/dashboard')
    await page.waitForTimeout(3000)

    // Dashboard should have rendered content
    const mainContent = await page.locator('main').textContent()
    expect(mainContent?.length).toBeGreaterThan(50)
    expect(errors).toEqual([])
  })
})
