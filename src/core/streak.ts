import { localDay } from './gate'
import type { AppState } from './state'

export interface Streak {
  days: number
  best: number
  /** Last local day (YYYY-MM-DD) with a finished sprint. */
  last: string | null
}

function dayBefore(day: string): string {
  const [y, m, d] = day.split('-').map(Number)
  return localDay(new Date(y, m - 1, d - 1))
}

/** Records a finished sprint today. Consecutive local days grow the streak; a gap resets it. */
export function markSprint(s: AppState, now: Date = new Date()): AppState {
  const today = localDay(now)
  const st = s.streak
  if (st.last === today) return s
  const days = st.last === dayBefore(today) ? st.days + 1 : 1
  return { ...s, streak: { days, best: Math.max(st.best, days), last: today } }
}

/** Current uptime in days: 0 once a whole day has been missed. */
export function uptime(s: AppState, now: Date = new Date()): number {
  const today = localDay(now)
  const st = s.streak
  if (st.last === today || st.last === dayBefore(today)) return st.days
  return 0
}
