import { questionById } from '../content'
import { recordAnswer } from './answers'
import { bugAnswer } from './bugs'
import { markSprint } from './streak'
import { questEvent } from './quests'
import { scoreMock, type MockResult } from './mock'
import { addXp } from './rewards'
import type { AppState } from './state'
import { xpFor } from './xp'

/** Scores the active mock, stores the result, updates the best score and pays mock XP. */
export function finishMock(
  s: AppState,
  now = Date.now(),
  auto = false,
): { state: AppState; result: MockResult | null } {
  if (!s.mock) return { state: s, result: null }
  const result = scoreMock(
    s.mock,
    (id) => questionById(id) ?? s.aiBank.find((q) => q.id === id),
    now,
    auto,
  )
  // canaries pay half: they are half the paper
  const xp = Math.round(
    xpFor({ type: 'mock', score: result.score }) * (result.kind === 'canary' ? 0.5 : 1),
  )
  const next: AppState = {
    ...s,
    mock: null,
    mocks: [...s.mocks, result].slice(-30),
    bestMock: result.kind === 'full' ? Math.max(s.bestMock, result.score) : s.bestMock,
  }
  const fed = markSprint(addXp(feedBack(next, result, now), xp), new Date(now))
  return { state: questEvent(fed, { type: 'mock' }, new Date(now)), result }
}

/**
 * Mock answers count toward stats. Every miss (blank included) files a bug and knocks its
 * module down to flaky until the next unit-test run.
 */
export function feedBack(s: AppState, r: MockResult, now = Date.now()): AppState {
  let out = s
  for (const it of r.items) {
    const q = questionById(it.qid) ?? s.aiBank.find((x) => x.id === it.qid)
    if (!q) continue
    out = recordAnswer(out, q, it.correct, now)
    if (!it.correct) {
      out = bugAnswer(out, q, false, false, now).state
      out = { ...out, flakyAt: { ...out.flakyAt, [q.module]: now } }
    }
  }
  return out
}
