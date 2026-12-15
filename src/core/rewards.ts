import type { Question } from '../content/types'
import { recordAnswer } from './answers'
import { bugAnswer, type BugEvent } from './bugs'
import { touchSession } from './leitner'
import { climb } from './picker'
import { questEvent } from './quests'
import { isGreen, moduleStatus } from './progress'
import type { AppState } from './state'
import { XP, xpFor } from './xp'

export interface Gain {
  xp: number
  reason: string
  bug?: BugEvent
}

export const addXp = (s: AppState, n: number): AppState => (n > 0 ? { ...s, xp: s.xp + n } : s)

/** Records an answer and pays its XP. Returns the new state and what was earned. */
export function answerReward(
  s: AppState,
  q: Question,
  correct: boolean,
  ms: number,
  now = Date.now(),
  hinted = false,
): { state: AppState; gain: Gain } {
  s = touchSession(s, now)
  const combo = correct ? s.combo + 1 : 0
  const last = s.history[q.id]?.last
  const repeat = !!last && now - last < XP.repeatWindowMs
  const xp = xpFor({ type: 'answer', diff: q.diff, correct, ms, combo, repeat, hinted })
  const recorded = addXp(recordAnswer(s, q, correct, now), xp)
  const { state: bugged, event } = bugAnswer(recorded, q, correct, hinted, now)
  const bounty = event.bounty ? xpFor({ type: 'bug' }) : 0
  let out: AppState = {
    ...addXp(bugged, bounty),
    combo,
    bestCombo: Math.max(s.bestCombo, combo),
    ladder: { ...bugged.ladder, [q.module]: climb(bugged.ladder[q.module], correct) },
  }
  const day = new Date(now)
  out = questEvent(out, { type: 'answer', module: q.module, correct, ms, combo }, day)
  if (event.squashed) out = questEvent(out, { type: 'squash' }, day)
  return {
    state: out,
    gain: {
      xp: xp + bounty,
      bug: event,
      reason: !correct ? 'miss' : repeat ? 'repeat (25%)' : hinted ? 'hinted (50%)' : 'correct',
    },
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
  const paid = { ...addXp(s, xp), paid: { ...s.paid, [key]: Date.now() } }
  return key.startsWith('green:') ? questEvent(paid, { type: 'green' }) : paid
}
