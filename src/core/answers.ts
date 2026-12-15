import type { Question } from '../content/types'
import type { AppState, RunRecord } from './state'
import { markSprint } from './streak'

/** Records one answer in the question history and the module tally. */
export function recordAnswer(
  s: AppState,
  q: Question,
  correct: boolean,
  now = Date.now(),
): AppState {
  const h = s.history[q.id] ?? { n: 0, right: 0, streak: 0, last: 0, lastRight: false }
  const m = s.modStats[q.module] ?? { n: 0, right: 0 }
  return {
    ...s,
    history: {
      ...s.history,
      [q.id]: {
        n: h.n + 1,
        right: h.right + (correct ? 1 : 0),
        streak: correct ? h.streak + 1 : 0,
        last: now,
        lastRight: correct,
      },
    },
    modStats: { ...s.modStats, [q.module]: { n: m.n + 1, right: m.right + (correct ? 1 : 0) } },
  }
}

/** Keeps the last 200 runs. A finished run counts as today's sprint for the uptime streak. */
export function recordRun(s: AppState, r: RunRecord): AppState {
  return markSprint({ ...s, runs: [...s.runs, r].slice(-200) }, new Date(r.at))
}
