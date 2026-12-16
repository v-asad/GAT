import { expect, test, type Locator, type Page } from '@playwright/test'
import { open } from './helpers.ts'

const SEED = { forceDeploy: true, lessons: { percent: { card: 5, done: true } } }
const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY))

/** The element's centre is on screen and nothing is drawn over it. */
async function expectReachable(target: Locator) {
  await expect(target).toBeVisible()
  const ok = await target.evaluate((el) => {
    const r = el.getBoundingClientRect()
    const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
    return !!hit && el.contains(hit)
  })
  expect(ok).toBe(true)
}

for (const [width, height] of [
  [320, 568],
  [360, 740],
  [414, 896],
]) {
  test(`${width}x${height}: Next stays reachable while messages show`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await open(page, '#test/percent', SEED)
    await page.locator('.opt').first().click()
    await expect(page.locator('.buddy')).toBeVisible()
    const next = page.getByRole('button', { name: /^next/i })
    await expectReachable(next)
    const [msg, btn] = [await page.locator('.buddy').boundingBox(), await next.boundingBox()]
    expect(msg!.y + msg!.height).toBeLessThan(btn!.y)
    await next.click()
    expect(await scrollY(page)).toBe(0)
  })

  test(`${width}x${height}: the mock and its results open at the top`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await open(page, '#deploy', SEED)
    await page.getByRole('button', { name: /start canary/i }).click()
    await expect(page.getByText('Q1 / 50')).toBeVisible()
    expect(await scrollY(page)).toBe(0)
    await expectReachable(page.locator('.opt').first())
    await expectReachable(page.getByRole('button', { name: /next/i }))
    await page.getByRole('button', { name: 'Submit', exact: true }).click()
    await page.getByRole('button', { name: /submit now/i }).click()
    await expect(page.getByRole('heading', { name: 'Postmortem' })).toBeVisible()
    expect(await scrollY(page)).toBe(0)
  })
}

test('sideways phone: tab bar fits and nothing scrolls sideways', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await open(page, '#test/percent', SEED)
  await expectReachable(page.getByRole('link', { name: 'Settings' }))
  await page.locator('.opt').last().click()
  await page.getByRole('button', { name: /^next/i }).click()
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(extra).toBeLessThanOrEqual(0)
})
