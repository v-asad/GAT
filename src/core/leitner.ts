import type { Bug } from './bugs'
import type { AppState } from './state'

const MIN = 60_000
/** Leitner boxes: 10 minutes, 1 hour, next session, 1 day. */
export const BOXES = [
  { label: '10 min', ms: 10 * MIN },
  { label: '1 hour', ms: 60 * MIN },
  { label: 'next session', ms: null },
  { label: '1 day', ms: 24 * 60 * MIN },
] as const
export const LAST_BOX = BOXES.length - 1
/** A new study session starts after this much idle time. */
export const SESSION_GAP_MS = 30 * MIN

/** Moves a bug up a box on a correct answer, back to box 0 on a miss, and sets its due time. */
export function reschedule(b: Bug, correct: boolean, now: number, session: number): Bug {
  const box = correct ? Math.min(LAST_BOX, b.box + 1) : 0
  const ms = BOXES[box].ms
  return { ...b, box, due: ms === null ? now : now + ms, session }
}

export function isDue(b: Bug, now: number, session: number): boolean {
  if (BOXES[b.box].ms === null) return session > b.session
  return now >= b.due
}

/** Open bugs that are due now, most overdue first. */
export function dueBugs(s: AppState, now = Date.now()): Bug[] {
  return Object.values(s.bugs)
    .filter((b) => b.squashedAt === undefined && isDue(b, now, s.session))
    .sort((a, b) => a.due - b.due)
}

/** When an open bug is next due, as a short label. */
export function dueLabel(b: Bug, now: number, session: number): string {
  if (isDue(b, now, session)) return 'due now'
  if (BOXES[b.box].ms === null) return 'next session'
  const m = Math.ceil((b.due - now) / MIN)
  if (m < 60) return `in ${m} min`
  const h = Math.round(m / 60)
  return h < 24 ? `in ${h} h` : 'tomorrow'
}

/** Starts a new session after 30 idle minutes and records activity. */
export function touchSession(s: AppState, now = Date.now()): AppState {
  const fresh = s.lastActive > 0 && now - s.lastActive > SESSION_GAP_MS
  return { ...s, session: s.session + (fresh ? 1 : 0), lastActive: now }
}
