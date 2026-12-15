import type { Difficulty, Question } from '../content/types'
import { shuffle, type Rng } from '../quiz/engine'
import { isDue } from './leitner'
import type { AppState } from './state'

export interface Ladder {
  level: Difficulty
  /** Correct answers in a row at this level. */
  up: number
  /** Wrong answers in a row at this level. */
  down: number
}
export const RAISE_AFTER = 3
export const LOWER_AFTER = 2

/** Raises difficulty after 3 correct in a row, lowers it after 2 wrong in a row. */
export function climb(l: Ladder | undefined, correct: boolean): Ladder {
  const cur = l ?? { level: 1, up: 0, down: 0 }
  if (correct) {
    const up = cur.up + 1
    if (up >= RAISE_AFTER && cur.level < 3)
      return { level: (cur.level + 1) as Difficulty, up: 0, down: 0 }
    return { ...cur, up, down: 0 }
  }
  const down = cur.down + 1
  if (down >= LOWER_AFTER && cur.level > 1)
    return { level: (cur.level - 1) as Difficulty, up: 0, down: 0 }
  return { ...cur, up: 0, down }
}

export const moduleLevel = (s: AppState, moduleId: string): Difficulty =>
  s.ladder[moduleId]?.level ?? 1

/**
 * Posterior mean error rate with a Beta(1, 1) prior: (wrong + 1) / (answers + 2).
 * Unseen modules score 0.5, so they get a fair share until there is evidence.
 */
export function errorWeight(s: AppState, moduleId: string): number {
  const st = s.modStats[moduleId] ?? { n: 0, right: 0 }
  return (st.n - st.right + 1) / (st.n + 2)
}

/**
 * Orders a pool: due bugs first, then unseen questions, then the stalest. Within a tier,
 * questions nearer the module's difficulty level come first; ties are shuffled.
 */
export function rankQuestions(
  pool: readonly Question[],
  s: AppState,
  now = Date.now(),
  rng: Rng = Math.random,
): Question[] {
  const tier = (q: Question) => {
    const b = s.bugs[q.id]
    if (b && b.squashedAt === undefined && isDue(b, now, s.session)) return 0
    return s.history[q.id] ? 2 : 1
  }
  return shuffle(pool, rng)
    .map((q) => ({
      q,
      t: tier(q),
      d: Math.abs(q.diff - moduleLevel(s, q.module)),
      last: s.history[q.id]?.last ?? 0,
    }))
    .sort((a, b) => a.t - b.t || a.d - b.d || a.last - b.last)
    .map((x) => x.q)
}

export function pickQuestions(
  pool: readonly Question[],
  n: number,
  s: AppState,
  now = Date.now(),
  rng: Rng = Math.random,
): Question[] {
  return rankQuestions(pool, s, now, rng).slice(0, n)
}

/**
 * Splits n questions across modules. Even split by default; weighted by error rate when asked,
 * with every module still getting at least one.
 */
export function allocate(
  modules: readonly string[],
  n: number,
  s: AppState,
  weighted = false,
): Record<string, number> {
  const out: Record<string, number> = Object.fromEntries(modules.map((m) => [m, 0]))
  if (!modules.length) return out
  const w = modules.map((m) => (weighted ? errorWeight(s, m) : 1))
  const total = w.reduce((a, b) => a + b, 0)
  let left = n
  modules.forEach((m, i) => {
    const k = Math.max(n >= modules.length ? 1 : 0, Math.floor((n * w[i]) / total))
    out[m] = Math.min(k, left)
    left -= out[m]
  })
  // hand out the remainder to the heaviest modules
  const order = modules.map((m, i) => ({ m, w: w[i] })).sort((a, b) => b.w - a.w)
  for (let i = 0; left > 0; i = (i + 1) % order.length, left--) out[order[i].m]++
  return out
}
