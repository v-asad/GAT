import type { Page } from '@playwright/test'

/** Opens the app with onboarding done, plus optional state overrides. */
export async function open(page: Page, hash = '', state: Record<string, unknown> = {}) {
  await page.addInitScript((s) => {
    if (sessionStorage.getItem('seeded')) return
    sessionStorage.setItem('seeded', '1')
    localStorage.setItem('gat.state', JSON.stringify({ schema: 1, onboarded: true, ...s }))
  }, state)
  await page.goto('/' + hash)
}

/** Answers the visible question by clicking its first option. */
export async function answerFirst(page: Page) {
  await page.locator('.opt').first().click()
}
