import { test as base, expect } from '@playwright/test'

/**
 * Every page starts as a returning visitor: the first-visit welcome overlay
 * (`WelcomeOverlay`) is modal and would otherwise sit over each test.
 * `welcome.spec.ts` uses the plain Playwright `test` to cover the first visit itself.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('advisor-desktop-welcomed', 'true')
    })
    await use(page)
  },
})

export { expect }
