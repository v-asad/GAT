import { expect, test } from '@playwright/test'
import { open } from './helpers.ts'

test('NAT flow: onboarding, subjects, physics test and a 45-question canary', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /let's go/i }).click()
  await page.getByRole('combobox').first().selectOption('nat-ie')
  await expect(page.getByLabel('GAT type')).toHaveCount(0)
  await page.getByRole('button', { name: /next/i }).click()
  await expect(page.getByText(/35-question diagnostic/i)).toBeVisible()
  await page.getByRole('button', { name: /skip diagnostic/i }).click()
  await expect(page.getByRole('link', { name: 'NAT home' })).toBeVisible()

  await page.goto('/#learn')
  for (const s of ['Physics', 'Chemistry', 'Mathematics'])
    await expect(page.getByRole('heading', { name: s, exact: true })).toBeVisible()

  await page.goto('/#deploy')
  await page.getByRole('button', { name: /deploy anyway/i }).click()
  await expect(page.getByText(/90 questions · 120 min/)).toBeVisible()
  await page.getByRole('button', { name: /start canary/i }).click()
  await expect(page.getByText('Q1 / 45')).toBeVisible()
  await page.getByRole('button', { name: 'Submit', exact: true }).click()
  await page.getByRole('button', { name: /submit now/i }).click()
  await expect(page.getByRole('progressbar', { name: 'Physics score' })).toBeVisible()
})

test('a physics unit test runs to its summary', async ({ page }) => {
  await open(page, '#test/phy-motion', {
    settings: { exam: 'nat-ie' },
    lessons: { 'phy-motion': { card: 5, done: true } },
  })
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press('1')
    await page.keyboard.press('Enter')
  }
  await expect(page.getByText(/10 total/)).toBeVisible()
})

test('an existing GAT learner stays on GAT', async ({ page }) => {
  await open(page, '#learn', { xp: 500 })
  await expect(page.getByRole('link', { name: 'GAT home' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Physics', exact: true })).toHaveCount(0)
})
