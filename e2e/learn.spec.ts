import { expect, test } from '@playwright/test'
import { open } from './helpers.ts'

test('onboarding can be skipped and leads home', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText(/i'm your rubber duck/i)).toBeVisible()
  await page.getByRole('button', { name: /skip setup/i }).click()
  await expect(page.getByRole('heading', { name: /ship your brain to prod/i })).toBeVisible()
})

test('learn flow: read a lesson, pass the quick checks, unlock tests', async ({ page }) => {
  await open(page, '#learn')
  await expect(page.getByRole('heading', { name: 'Read the docs' })).toBeVisible()
  await page.getByRole('link', { name: 'Read the docs' }).first().click()
  await expect(page.getByRole('heading', { name: 'Percentages' })).toBeVisible()
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: /next/i }).click()
  for (let i = 0; i < 3; i++) {
    await page.locator('.opt').first().click()
    await expect(page.getByRole('status').filter({ hasText: /correct|not quite/i })).toBeVisible()
    const next = page.getByRole('button', { name: /next check|complete lesson/i })
    await next.click()
  }
  await expect(page.getByRole('link', { name: 'Run tests' })).toBeVisible()
  await page.reload()
  await page.goto('/#learn')
  await expect(page.getByText('untested').first()).toBeVisible()
})
