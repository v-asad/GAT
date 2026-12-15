import { describe, expect, it } from 'vitest'
import type { Question } from '../content/types'
import { isOpen, openBugs } from './bugs'
import { answerReward } from './rewards'
import { defaultState, type AppState } from './state'

const q: Question = {
  id: 'percent-q1',
  module: 'percent',
  diff: 1,
  q: 'q',
  options: ['a', 'b', 'c', 'd'],
  answer: 0,
  explain: 'e',
}
const ans = (s: AppState, correct: boolean, hinted = false, at = 0) =>
  answerReward(s, q, correct, 90_000, at, hinted)

describe('bug backlog', () => {
  it('files a bug on a miss', () => {
    const r = ans(defaultState(), false)
    expect(r.gain.bug?.filed).toBe(true)
    expect(openBugs(r.state)).toHaveLength(1)
    expect(r.state.bugs[q.id]).toMatchObject({ module: 'percent', misses: 1, clean: 0 })
  })
  it('squashes after two clean answers and pays the bounty once', () => {
    let s = ans(defaultState(), false).state
    s = ans(s, true, true, 1).state // hinted: not clean
    expect(s.bugs[q.id].clean).toBe(0)
    s = ans(s, true, false, 2).state
    const squash = ans(s, true, false, 3)
    expect(squash.gain.bug).toEqual({ squashed: true, bounty: true })
    expect(isOpen(squash.state.bugs[q.id])).toBe(false)
    // answer XP: 10 × 1.5 combo × 25% repeat ≈ 4, plus the full 25 bounty
    expect(squash.gain.xp).toBe(25 + 4)
    // reopen and squash again: no second bounty
    s = ans(squash.state, false, false, 4).state
    expect(isOpen(s.bugs[q.id])).toBe(true)
    expect(s.bugs[q.id].misses).toBe(2)
    s = ans(s, true, false, 5).state
    const again = ans(s, true, false, 6)
    expect(again.gain.bug).toEqual({ squashed: true, bounty: false })
  })
  it('a miss resets the clean count', () => {
    let s = ans(defaultState(), false).state
    s = ans(s, true, false, 1).state
    s = ans(s, false, false, 2).state
    expect(s.bugs[q.id].clean).toBe(0)
  })
})
