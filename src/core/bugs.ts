import type { Question } from '../content/types'
import { reschedule } from './leitner'
import type { AppState } from './state'

/** Clean (correct, unhinted) answers in a row needed to squash a bug. */
export const SQUASH_AFTER = 2

export interface Bug {
  qid: string
  module: string
  /** When the bug was first filed, epoch ms. */
  createdAt: number
  /** Times the question was missed. */
  misses: number
  /** Clean answers in a row since the last miss. */
  clean: number
  /** Set when squashed. A new miss reopens the bug. */
  squashedAt?: number
  /** Leitner box, 0–3. */
  box: number
  /** When the bug is next due for review, epoch ms. */
  due: number
  /** Session number when it was last seen, for the "next session" box. */
  session: number
}

export const isOpen = (b: Bug) => b.squashedAt === undefined
export const openBugs = (s: AppState) => Object.values(s.bugs).filter(isOpen)

export interface BugEvent {
  filed?: boolean
  squashed?: boolean
  /** Bounty paid for this squash (only the first time a bug is squashed). */
  bounty?: boolean
}

/**
 * Updates the bug backlog for one answer. Misses file (or reopen) a bug; two clean answers in a
 * row squash it. The bounty is paid once per question, ever.
 */
export function bugAnswer(
  s: AppState,
  q: Question,
  correct: boolean,
  hinted: boolean,
  now = Date.now(),
): { state: AppState; event: BugEvent } {
  const b = s.bugs[q.id]
  if (!correct) {
    const bug = reschedule(
      {
        qid: q.id,
        module: q.module,
        createdAt: b?.createdAt ?? now,
        misses: (b?.misses ?? 0) + 1,
        clean: 0,
        box: 0,
        due: now,
        session: s.session,
      },
      false,
      now,
      s.session,
    )
    return { state: { ...s, bugs: { ...s.bugs, [q.id]: bug } }, event: { filed: !b || !isOpen(b) } }
  }
  if (!b || !isOpen(b)) return { state: s, event: {} }
  const clean = hinted ? b.clean : b.clean + 1
  const moved = reschedule(b, !hinted, now, s.session)
  if (clean < SQUASH_AFTER)
    return { state: { ...s, bugs: { ...s.bugs, [q.id]: { ...moved, clean } } }, event: {} }
  const key = `bug:${q.id}`
  const bounty = !s.paid[key]
  return {
    state: {
      ...s,
      bugs: { ...s.bugs, [q.id]: { ...moved, clean, squashedAt: now } },
      paid: bounty ? { ...s.paid, [key]: now } : s.paid,
    },
    event: { squashed: true, bounty },
  }
}
