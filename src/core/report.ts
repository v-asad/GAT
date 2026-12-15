import { questionById } from '../content'
import type { AppState } from './state'
import { XP } from './xp'

/**
 * Reports a bad question: hides it from every future run, deletes its bug, takes its misses
 * out of the module stats, and refunds the XP a correct answer would have paid if it was missed.
 */
export function reportQuestion(
  s: AppState,
  qid: string,
  now = Date.now(),
): { state: AppState; refund: number } {
  if (s.reported[qid]) return { state: s, refund: 0 }
  const q = questionById(qid) ?? s.aiBank.find((x) => x.id === qid)
  const h = s.history[qid]
  const misses = h ? h.n - h.right : 0
  const refund = misses > 0 && q && !s.paid[`refund:${qid}`] ? XP.base[q.diff] : 0
  const bugs = { ...s.bugs }
  delete bugs[qid]
  const modStats = { ...s.modStats }
  if (q && misses > 0 && modStats[q.module]) {
    const m = modStats[q.module]
    modStats[q.module] = { n: Math.max(0, m.n - misses), right: m.right }
  }
  return {
    state: {
      ...s,
      reported: { ...s.reported, [qid]: now },
      bugs,
      modStats,
      xp: s.xp + refund,
      paid: refund ? { ...s.paid, [`refund:${qid}`]: now } : s.paid,
    },
    refund,
  }
}

export function restoreQuestion(s: AppState, qid: string): AppState {
  if (!s.reported[qid]) return s
  const reported = { ...s.reported }
  delete reported[qid]
  return { ...s, reported }
}
