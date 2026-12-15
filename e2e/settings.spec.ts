import { expect, test } from '@playwright/test'
import { open } from './helpers.ts'

test('settings flow: exam date, theme and weights persist across reloads', async ({ page }) => {
  await open(page, '#settings')
  await page.getByLabel('Exam date').fill('2026-12-17')
  await page.getByLabel('Theme').selectOption('dark')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByLabel('Verbal').fill('50')
  await page.getByLabel('Analytical').fill('10')
  await page.getByRole('button', { name: /save weights/i }).click()
  await page.reload()
  await expect(page.getByLabel('Exam date')).toHaveValue('2026-12-17')
  await expect(page.getByLabel('Theme')).toHaveValue('dark')
  await expect(page.getByLabel('Verbal')).toHaveValue('50')
})

test('reset asks for confirmation', async ({ page }) => {
  await open(page, '#settings', { xp: 500 })
  await page.getByRole('button', { name: /reset everything/i }).click()
  await expect(page.getByRole('heading', { name: /reset all progress/i })).toBeVisible()
  await page.getByRole('button', { name: /yes, reset/i }).click()
  await expect(page.getByText(/i'm your rubber duck/i)).toBeVisible()
})
