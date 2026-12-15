import { questionById } from '../content'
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
  return { state: addXp(next, xp), result }
}
