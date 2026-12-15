import { expect, test } from '@playwright/test'
import { open } from './helpers.ts'

test('mock flow: gate, canary, palette, submit, boss and postmortem', async ({ page }) => {
  await open(page, '#deploy')
  await expect(page.getByText(/deploy is gated/i)).toBeVisible()
  await page.getByRole('button', { name: /deploy anyway/i }).click()
  await page.getByRole('button', { name: /start canary/i }).click()
  await expect(page.getByText('Q1 / 50')).toBeVisible()
  await page.locator('.opt').first().click()
  await page.getByRole('button', { name: /^⚑ flag$/i }).click()
  await page.getByRole('button', { name: 'Question 3, blank' }).click()
  await expect(page.getByText('Q3 / 50')).toBeVisible()
  // the timer survives a reload
  await page.reload()
  await expect(page.getByText('Q3 / 50')).toBeVisible()
  await page.getByRole('button', { name: 'Submit', exact: true }).click()
  await expect(page.getByText(/49 questions are still blank/)).toBeVisible()
  await page.getByRole('button', { name: /submit now/i }).click()
  await expect(page.getByRole('progressbar', { name: /proctor's hp/i })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Postmortem' })).toBeVisible()
})
