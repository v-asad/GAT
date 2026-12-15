import { expect, test } from '@playwright/test'
import { open } from './helpers.ts'

test('unit test flow: 10 questions, keyboard, summary', async ({ page }) => {
  await open(page, '#test/percent', { lessons: { percent: { card: 5, done: true } } })
  for (let i = 1; i <= 10; i++) {
    await expect(page.getByText(`${i} / 10`)).toBeVisible()
    await page.keyboard.press('a')
    await expect(page.locator('.qv__explain')).toBeVisible()
    await page.keyboard.press('Enter')
  }
  await expect(page.getByText(/Tests: \d+ failed, \d+ passed, 10 total/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible()
})

test('locked tests explain how to unlock', async ({ page }) => {
  await open(page, '#test/ratio')
  await expect(page.getByRole('heading', { name: /tests locked/i })).toBeVisible()
})
