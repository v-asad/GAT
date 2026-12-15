import type { Question } from '../content/types'

export type Rng = () => number
export type RunKind = 'unit' | 'integration' | 'squash' | 'diagnostic'

export interface RunItem {
  qid: string
  /** Display order of options, as indexes into question.options. */
  order: number[]
  picked: number | null
  correct?: boolean
  /** Time spent on the question, in ms. */
  ms?: number
}

export interface Run {
  id: string
  kind: RunKind
  /** Module id for unit tests. */
  module?: string
  items: RunItem[]
  /** Index of the current item. Equals items.length when the run is over. */
  i: number
  startedAt: number
  /** When the current item was shown. */
  shownAt: number
}

/** Fisher–Yates shuffle that returns a new array. */
export function shuffle<T>(arr: readonly T[], rng: Rng = Math.random): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Deterministic RNG for tests (mulberry32). */
export function seeded(seed: number): Rng {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

export function startRun(
  kind: RunKind,
  questions: readonly Question[],
  opts: { now?: number; rng?: Rng; module?: string; shuffleQuestions?: boolean } = {},
): Run {
  const now = opts.now ?? Date.now()
  const rng = opts.rng ?? Math.random
  const qs = opts.shuffleQuestions === false ? [...questions] : shuffle(questions, rng)
  return {
    id: `${kind}-${now.toString(36)}`,
    kind,
    ...(opts.module ? { module: opts.module } : {}),
    items: qs.map((q) => ({ qid: q.id, order: shuffle([0, 1, 2, 3], rng), picked: null })),
    i: 0,
    startedAt: now,
    shownAt: now,
  }
}

/** Records an answer for the current item. Ignores repeat answers. */
export function answerCurrent(run: Run, q: Question, picked: number, now = Date.now()): Run {
  const item = run.items[run.i]
  if (!item || item.qid !== q.id || item.picked !== null) return run
  const items = [...run.items]
  items[run.i] = {
    ...item,
    picked,
    correct: picked === q.answer,
    ms: Math.max(0, now - run.shownAt),
  }
  return { ...run, items }
}

/** Skips the current item without an answer (counts as wrong, keeps the time). */
export function skipCurrent(run: Run, now = Date.now()): Run {
  const item = run.items[run.i]
  if (!item || item.picked !== null) return run
  const items = [...run.items]
  items[run.i] = { ...item, picked: -1, correct: false, ms: Math.max(0, now - run.shownAt) }
  return { ...run, items }
}

export function advance(run: Run, now = Date.now()): Run {
  if (run.i >= run.items.length) return run
  return { ...run, i: run.i + 1, shownAt: now }
}

export const isOver = (run: Run) => run.i >= run.items.length

export interface RunResult {
  total: number
  answered: number
  right: number
  wrong: number
  accuracy: number
  ms: number
}

export function runResult(run: Run): RunResult {
  const answered = run.items.filter((x) => x.picked !== null)
  const right = answered.filter((x) => x.correct).length
  return {
    total: run.items.length,
    answered: answered.length,
    right,
    wrong: answered.length - right,
    accuracy: run.items.length ? right / run.items.length : 0,
    ms: answered.reduce((t, x) => t + (x.ms ?? 0), 0),
  }
}
