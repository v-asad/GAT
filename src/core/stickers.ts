import { MODULES } from '../content'
import type { Section } from '../content/types'
import { openBugs } from './bugs'
import { levelFor } from './levels'
import { lessonDone, moduleStatus } from './progress'
import type { AppState } from './state'

export interface Sticker {
  id: string
  name: string
  /** How to unlock, shown on locked stickers. */
  hint: string
  glyph: string
  color: string
  test: (s: AppState) => boolean
}

const docsRead = (s: AppState, sec: Section) =>
  MODULES.filter((m) => m.section === sec).every((m) => lessonDone(s, m.id))
const anyStatus = (s: AppState, st: string[]) =>
  MODULES.some((m) => st.includes(moduleStatus(s, m.id)))
const squashed = (s: AppState) => Object.values(s.bugs).filter((b) => b.squashedAt).length

export const STICKERS: Sticker[] = [
  {
    id: 'hello',
    name: 'Hello, world',
    hint: 'Finish your first lesson',
    glyph: '>_',
    color: '#c8b6ff',
    test: (s) => Object.values(s.lessons).some((l) => l.done),
  },
  {
    id: 'first',
    name: 'First green',
    hint: 'Answer a question correctly',
    glyph: '✓',
    color: '#b6f04a',
    test: (s) => Object.values(s.history).some((h) => h.right > 0),
  },
  {
    id: 'passing',
    name: 'Build passing',
    hint: 'Get a module to passing',
    glyph: 'OK',
    color: '#b6f04a',
    test: (s) => anyStatus(s, ['passing', 'lts']),
  },
  {
    id: 'lts',
    name: 'Long-term support',
    hint: 'Reach LTS on a module',
    glyph: 'LTS',
    color: '#4cc3ff',
    test: (s) => anyStatus(s, ['lts']),
  },
  {
    id: 'combo6',
    name: 'Double XP',
    hint: 'Hit a 6-answer combo',
    glyph: '×2',
    color: '#ff8a1f',
    test: (s) => s.bestCombo >= 6,
  },
  {
    id: 'combo10',
    name: 'Triple XP',
    hint: 'Hit a 10-answer combo',
    glyph: '×3',
    color: '#ff5a3c',
    test: (s) => s.bestCombo >= 10,
  },
  {
    id: 'exterminator',
    name: 'Exterminator',
    hint: 'Squash 10 bugs',
    glyph: '🐞',
    color: '#ff5a3c',
    test: (s) => squashed(s) >= 10,
  },
  {
    id: 'inbox0',
    name: 'Inbox zero',
    hint: 'Clear a backlog of 5+ bugs',
    glyph: '0',
    color: '#fffdf7',
    test: (s) => Object.keys(s.bugs).length >= 5 && openBugs(s).length === 0,
  },
  {
    id: 'quant',
    name: 'Quant docs',
    hint: 'Read every Quant lesson',
    glyph: 'Σ',
    color: '#2f5bff',
    test: (s) => docsRead(s, 'quant'),
  },
  {
    id: 'analytical',
    name: 'Logic docs',
    hint: 'Read every Analytical lesson',
    glyph: '∴',
    color: '#2f5bff',
    test: (s) => docsRead(s, 'analytical'),
  },
  {
    id: 'verbal',
    name: 'Verbal docs',
    hint: 'Read every Verbal lesson',
    glyph: 'Aa',
    color: '#2f5bff',
    test: (s) => docsRead(s, 'verbal'),
  },
  {
    id: 'canary',
    name: 'Canary',
    hint: 'Finish a canary release',
    glyph: '🐤',
    color: '#ffd23f',
    test: (s) => s.mocks.some((m) => m.kind === 'canary'),
  },
  {
    id: 'slayer',
    name: 'Proctor slayer',
    hint: 'Score 85+ on a full mock',
    glyph: '⚔',
    color: '#14121f',
    test: (s) => s.bestMock >= 85,
  },
  {
    id: 'uptime3',
    name: 'Three nines',
    hint: 'Keep a 3-day uptime streak',
    glyph: '▲3',
    color: '#b6f04a',
    test: (s) => s.streak.best >= 3,
  },
  {
    id: 'quests',
    name: 'Quest master',
    hint: 'Finish all 3 quests in a day',
    glyph: '★',
    color: '#ffd23f',
    test: (s) => !!s.quests && s.quests.list.every((q) => q.done),
  },
  {
    id: 'v1',
    name: 'v1.0 shipped',
    hint: 'Reach v1.0 Exam-ready',
    glyph: 'v1',
    color: '#ff5a3c',
    test: (s) => levelFor(s.xp, s.bestMock).version === '1.0',
  },
]

/** Unlocks any newly earned stickers. Returns the state and the new ones. */
export function checkStickers(
  s: AppState,
  now = Date.now(),
): { state: AppState; fresh: Sticker[] } {
  const fresh = STICKERS.filter((st) => !s.stickers[st.id] && st.test(s))
  if (!fresh.length) return { state: s, fresh }
  const stickers = { ...s.stickers }
  for (const st of fresh) stickers[st.id] = now
  return { state: { ...s, stickers }, fresh }
}
