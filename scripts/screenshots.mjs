// Captures README screenshots from a production preview build.
// Usage: npx vite build && (npx vite preview --port 4173 &) && node scripts/screenshots.mjs
import { chromium } from '@playwright/test'

const BASE = process.env.BASE ?? 'http://localhost:4173/'
const now = Date.now()
const state = {
  schema: 1,
  onboarded: true,
  xp: 2140,
  combo: 4,
  bestCombo: 7,
  settings: { examDate: '2026-12-17', theme: 'light' },
  lessons: Object.fromEntries(
    ['percent', 'ratio', 'algebra', 'work', 'speed', 'series', 'vocab'].map((m) => [
      m,
      { card: 5, done: true },
    ]),
  ),
  modStats: {
    percent: { n: 22, right: 20 },
    ratio: { n: 10, right: 8 },
    algebra: { n: 10, right: 5 },
    series: { n: 8, right: 6 },
  },
  runs: [
    { id: 'a', kind: 'unit', module: 'percent', at: now - 9e6, total: 10, right: 9, ms: 1 },
    { id: 'b', kind: 'unit', module: 'ratio', at: now - 8e6, total: 10, right: 8, ms: 1 },
    { id: 'c', kind: 'unit', module: 'algebra', at: now - 7e6, total: 10, right: 5, ms: 1 },
  ],
  streak: { days: 2, best: 2, last: new Date().toISOString().slice(0, 10) },
  stickers: { hello: now, first: now, passing: now, lts: now, combo6: now },
  bugs: {
    'algebra-q7': {
      qid: 'algebra-q7',
      module: 'algebra',
      createdAt: now,
      misses: 2,
      clean: 1,
      box: 1,
      due: now - 1,
      session: 1,
    },
    'speed-q8': {
      qid: 'speed-q8',
      module: 'speed',
      createdAt: now,
      misses: 1,
      clean: 0,
      box: 0,
      due: now + 6e5,
      session: 1,
    },
  },
}

const shots = [
  ['home', ''],
  ['learn', '#learn'],
  ['lesson', '#learn/percent'],
  ['bugs', '#bugs'],
  ['stickers', '#stickers'],
]

const browser = await chromium.launch()
for (const [name, hash, w, h] of [
  ...shots.map((s) => [...s, 1280, 860]),
  ['mobile-home', '', 390, 844],
]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })
  await page.addInitScript((s) => localStorage.setItem('gat.state', JSON.stringify(s)), state)
  await page.goto(BASE + hash)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForTimeout(400)
  await page.screenshot({ path: `docs/screenshots/${name}.png` })
  await page.close()
}
// NAT-IE
const nat = await browser.newPage({ viewport: { width: 1280, height: 860 } })
await nat.addInitScript((s) => localStorage.setItem('gat.state', JSON.stringify(s)), {
  ...state,
  settings: { ...state.settings, exam: 'nat-ie' },
  lessons: { ...state.lessons, 'phy-motion': { card: 5, done: true } },
})
await nat.goto(BASE + '#learn')
await nat
  .locator('#sec-physics')
  .evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top - 90))
await nat.waitForTimeout(400)
await nat.screenshot({ path: 'docs/screenshots/nat-learn.png' })
await nat.close()
// a unit test mid-run, answered
const page = await browser.newPage({ viewport: { width: 1280, height: 860 } })
await page.addInitScript((s) => localStorage.setItem('gat.state', JSON.stringify(s)), state)
await page.goto(BASE + '#test/percent')
await page.keyboard.press('b')
await page.waitForTimeout(400)
await page.screenshot({ path: 'docs/screenshots/unit-test.png' })
await browser.close()
console.log('screenshots written')
