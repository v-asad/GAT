import type { Question } from '../content/types'
import { recordAnswer } from './answers'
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
  const xp = xpFor({ type: 'answer', diff: q.diff, correct, ms })
  return {
    state: addXp(recordAnswer(s, q, correct, now), xp),
    gain: { xp, reason: correct ? (ms < 60_000 ? 'correct + speed bonus' : 'correct') : 'miss' },
  }
}
