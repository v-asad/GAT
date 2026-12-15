import type { Question } from '../content/types'
import { recordAnswer } from './answers'
import { isGreen, moduleStatus } from './progress'
import type { AppState } from './state'
import { xpFor } from './xp'

export interface Gain {
  xp: number
  reason: string
}

export const addXp = (s: AppState, n: number): AppState => (n > 0 ? { ...s, xp: s.xp + n } : s)

/** Records an answer and pays its XP. Returns the new state and what was earned. */
export function answerReward(
  s: AppState,
  q: Question,
  correct: boolean,
  ms: number,
  now = Date.now(),
): { state: AppState; gain: Gain } {
  const combo = correct ? s.combo + 1 : 0
  const xp = xpFor({ type: 'answer', diff: q.diff, correct, ms, combo })
  const next = addXp(recordAnswer(s, q, correct, now), xp)
  return {
    state: { ...next, combo, bestCombo: Math.max(s.bestCombo, combo) },
    gain: { xp, reason: correct ? (ms < 60_000 ? 'correct + speed bonus' : 'correct') : 'miss' },
  }
}

/** A skipped question breaks the combo. */
export const breakCombo = (s: AppState): AppState => (s.combo ? { ...s, combo: 0 } : s)

/** XP for a module turning green or reaching LTS for the first time, given state before/after. */
export function statusReward(before: AppState, after: AppState, moduleId: string): Gain | null {
  const was = moduleStatus(before, moduleId)
  const now = moduleStatus(after, moduleId)
  if (now === 'lts' && was !== 'lts' && !after.paid[`lts:${moduleId}`])
    return { xp: xpFor({ type: 'lts' }), reason: 'LTS release' }
  if (isGreen(now) && !isGreen(was) && !after.paid[`green:${moduleId}`])
    return { xp: xpFor({ type: 'module-green' }), reason: 'build passing' }
  return null
}

/** Pays a one-off reward and remembers it so it is never paid twice. */
export function payOnce(s: AppState, key: string, xp: number): AppState {
  if (s.paid[key]) return s
  return { ...addXp(s, xp), paid: { ...s.paid, [key]: Date.now() } }
}
