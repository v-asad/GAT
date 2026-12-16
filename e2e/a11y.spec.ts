import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { open } from './helpers.ts'

const SEED = {
  lessons: { percent: { card: 5, done: true }, ratio: { card: 2, done: false } },
  modStats: { percent: { n: 10, right: 6 } },
  settings: { examDate: '2026-12-17' },
}

const SCREENS = [
  ['home', ''],
  ['plan', '#home/plan'],
  ['learn', '#learn'],
  ['lesson', '#learn/ratio'],
  ['tests', '#test'],
  ['unit test', '#test/percent'],
  ['deploy', '#deploy'],
  ['bugs', '#bugs'],
  ['stickers', '#stickers'],
  ['settings', '#settings'],
] as const

async function checkPage(page: Page) {
  await expect(page.locator('main')).toBeVisible()
  // let entrance animations (fades) finish before measuring contrast
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
        .map((a) => a.finished),
    ),
  )
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  const summary = results.violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
  )
  expect(summary).toEqual([])
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
}

for (const theme of ['light', 'dark'] as const) {
  for (const [name, hash] of SCREENS) {
    test(`${name} (${theme}): no WCAG AA violations and no sideways scroll at 360px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 360, height: 760 })
      await open(page, hash, { ...SEED, settings: { ...SEED.settings, theme } })
      await checkPage(page)
    })
  }
}

for (const theme of ['light', 'dark'] as const) {
  for (const [name, hash] of [
    ['home', ''],
    ['learn', '#learn'],
    ['physics lesson', '#learn/phy-motion'],
    ['tests', '#test'],
    ['settings', '#settings'],
  ] as const) {
    test(`NAT ${name} (${theme}): no WCAG AA violations and no sideways scroll at 360px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 360, height: 760 })
      await open(page, hash, { settings: { ...SEED.settings, theme, exam: 'nat-ie' } })
      await checkPage(page)
    })
  }
}

test('keyboard: skip link, nav and a whole unit test without a mouse', async ({ page }) => {
  await open(page, '', { lessons: { percent: { card: 5, done: true } } })
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: /skip to content/i })
  await expect(skip).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#main')).toBeFocused()
  await page.goto('/#test/percent')
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press(String((i % 4) + 1))
    await page.keyboard.press('Enter')
  }
  await expect(page.getByText(/10 total/)).toBeVisible()
})
