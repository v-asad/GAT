import { questionById } from '../content'
import type { Question } from '../content/types'
import { openBugs } from './bugs'
import { dueBugs } from './leitner'
import type { AppState } from './state'

export const SQUASH_SIZE = 10

/** Squash run: due bugs first (most overdue first), then other open bugs by due time. */
export function buildSquash(s: AppState, now = Date.now(), n = SQUASH_SIZE): Question[] {
  const due = dueBugs(s, now)
  const dueIds = new Set(due.map((b) => b.qid))
  const rest = openBugs(s)
    .filter((b) => !dueIds.has(b.qid))
    .sort((a, b) => a.due - b.due)
  return [...due, ...rest]
    .filter((b) => !s.reported[b.qid])
    .map((b) => questionById(b.qid))
    .filter((q): q is Question => !!q)
    .slice(0, n)
}
