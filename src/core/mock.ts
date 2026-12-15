import { BANK, MODULES } from '../content'
import type { Question, Section } from '../content/types'
import { shuffle, type Rng } from '../quiz/engine'
import { allocate } from './picker'
import type { AppState } from './state'

export type MockKind = 'full' | 'canary'
export const MOCK_SPEC: Record<MockKind, { n: number; minutes: number; label: string }> = {
  full: { n: 100, minutes: 120, label: 'Full deploy · 100 questions · 120 min' },
  canary: { n: 50, minutes: 60, label: 'Canary · 50 questions · 60 min' },
}
/** Section order in the paper. */
export const EXAM_ORDER: Section[] = ['verbal', 'quant', 'analytical']

export interface MockItem {
  qid: string
  section: Section
  order: number[]
  picked: number | null
  flagged: boolean
  /** Time spent viewing this question, ms. */
  ms: number
}

export interface ActiveMock {
  id: string
  kind: MockKind
  items: MockItem[]
  i: number
  startedAt: number
  endsAt: number
  /** When the current question was opened. */
  viewAt: number
}

export interface MockResult {
  id: string
  kind: MockKind
  at: number
  /** Percent, 0–100. */
  score: number
  right: number
  total: number
  sections: Partial<Record<Section, { right: number; total: number }>>
  items: (Pick<MockItem, 'qid' | 'section' | 'picked' | 'flagged' | 'ms'> & { correct: boolean })[]
  /** Time used, ms. */
  used: number
  auto: boolean
}

const sectionOf = (q: Question): Section =>
  MODULES.find((m) => m.id === q.module)?.section ?? 'quant'

/** Every question available for mocks, hand-verified first. Reported questions are excluded. */
export function mockPool(s: AppState): Question[] {
  const hidden = s.reported
  const all = [...BANK, ...MODULES.flatMap((m) => m.checks), ...s.aiBank]
  return all.filter((q) => !hidden[q.id])
}

/**
 * Splits n across sections by the weights in settings, moving any shortfall (a section without
 * enough questions) to the others so the paper is always full.
 */
export function sectionCounts(
  weights: Record<Section, number>,
  n: number,
  available: Record<Section, number>,
): Record<Section, number> {
  const out = { verbal: 0, quant: 0, analytical: 0 } as Record<Section, number>
  const total = EXAM_ORDER.reduce((t, s) => t + (weights[s] ?? 0), 0) || 1
  let left = n
  for (const s of EXAM_ORDER) {
    out[s] = Math.min(available[s], Math.round((n * (weights[s] ?? 0)) / total))
    left -= out[s]
  }
  // fill rounding gaps and shortfalls from sections that still have questions
  while (left > 0) {
    const s = EXAM_ORDER.filter((x) => out[x] < available[x]).sort(
      (a, b) => (weights[b] ?? 0) - (weights[a] ?? 0),
    )[0]
    if (!s) break
    out[s]++
    left--
  }
  while (left < 0) {
    const s = EXAM_ORDER.filter((x) => out[x] > 0).sort((a, b) => out[b] - out[a])[0]
    out[s]--
    left++
  }
  return out
}

/** Picks a section's questions: modules mixed evenly, hand-verified before AI, then shuffled. */
function pickSection(pool: Question[], n: number, s: AppState, rng: Rng): Question[] {
  const mods = [...new Set(pool.map((q) => q.module))]
  const share = allocate(mods, n, s)
  const picked: Question[] = []
  for (const m of mods) {
    const qs = pool.filter((q) => q.module === m)
    const ranked = [
      ...shuffle(
        qs.filter((q) => q.source !== 'ai'),
        rng,
      ),
      ...shuffle(
        qs.filter((q) => q.source === 'ai'),
        rng,
      ),
    ]
    picked.push(...ranked.slice(0, share[m]))
  }
  // a module with too few questions leaves a gap: top up from anything unused in the section
  if (picked.length < n) {
    const used = new Set(picked.map((q) => q.id))
    picked.push(
      ...shuffle(
        pool.filter((q) => !used.has(q.id)),
        rng,
      ).slice(0, n - picked.length),
    )
  }
  return shuffle(picked, rng)
}

export function buildMock(
  s: AppState,
  kind: MockKind,
  now = Date.now(),
  rng: Rng = Math.random,
): ActiveMock {
  const spec = MOCK_SPEC[kind]
  const pool = mockPool(s)
  const bySection = Object.fromEntries(
    EXAM_ORDER.map((sec) => [sec, pool.filter((q) => sectionOf(q) === sec)]),
  ) as Record<Section, Question[]>
  const counts = sectionCounts(
    s.settings.sections,
    spec.n,
    Object.fromEntries(EXAM_ORDER.map((x) => [x, bySection[x].length])) as Record<Section, number>,
  )
  const items: MockItem[] = EXAM_ORDER.flatMap((sec) =>
    pickSection(bySection[sec], counts[sec], s, rng).map((q) => ({
      qid: q.id,
      section: sec,
      order: shuffle([0, 1, 2, 3], rng),
      picked: null,
      flagged: false,
      ms: 0,
    })),
  )
  return {
    id: `mock-${now.toString(36)}`,
    kind,
    items,
    i: 0,
    startedAt: now,
    endsAt: now + spec.minutes * 60_000,
    viewAt: now,
  }
}

export const timeLeft = (m: ActiveMock, now = Date.now()) => Math.max(0, m.endsAt - now)

/** Adds the time since the current question was opened to it, then moves to question i. */
export function goTo(m: ActiveMock, i: number, now = Date.now()): ActiveMock {
  const items = [...m.items]
  items[m.i] = {
    ...items[m.i],
    ms: items[m.i].ms + Math.max(0, Math.min(now, m.endsAt) - m.viewAt),
  }
  return { ...m, items, i: Math.max(0, Math.min(items.length - 1, i)), viewAt: now }
}

export function pick(m: ActiveMock, option: number | null): ActiveMock {
  const items = [...m.items]
  items[m.i] = { ...items[m.i], picked: option }
  return { ...m, items }
}

export function toggleFlag(m: ActiveMock, i = m.i): ActiveMock {
  const items = [...m.items]
  items[i] = { ...items[i], flagged: !items[i].flagged }
  return { ...m, items }
}

/** Scores a mock. No feedback is shown during the exam; everything is revealed here. */
export function scoreMock(
  m: ActiveMock,
  lookup: (id: string) => Question | undefined,
  now = Date.now(),
  auto = false,
): MockResult {
  const closed = goTo(m, m.i, now)
  const sections: MockResult['sections'] = {}
  const items = closed.items.map((it) => {
    const q = lookup(it.qid)
    const correct = !!q && it.picked === q.answer
    const sec = (sections[it.section] ??= { right: 0, total: 0 })
    sec.total++
    if (correct) sec.right++
    return {
      qid: it.qid,
      section: it.section,
      picked: it.picked,
      flagged: it.flagged,
      ms: it.ms,
      correct,
    }
  })
  const right = items.filter((x) => x.correct).length
  return {
    id: m.id,
    kind: m.kind,
    at: now,
    score: items.length ? Math.round((right / items.length) * 1000) / 10 : 0,
    right,
    total: items.length,
    sections,
    items,
    used: Math.min(now, m.endsAt) - m.startedAt,
    auto,
  }
}
