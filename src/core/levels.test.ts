import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { levelFor } from './levels'

describe('levels', () => {
  it('maps XP to versions and titles', () => {
    expect(levelFor(0)).toMatchObject({ version: '0.1', title: 'Intern', base: 0, next: 300 })
    expect(levelFor(299).version).toBe('0.1')
    expect(levelFor(300)).toMatchObject({ version: '0.2', title: 'Junior I', next: 900 })
    expect(levelFor(12_500)).toMatchObject({ version: '0.9', title: 'Principal' })
  })
  it('gates v1.0 on a mock score of 85+', () => {
    expect(levelFor(20_000, 84)).toMatchObject({ version: '0.9', gated: true })
    expect(levelFor(20_000, 85)).toMatchObject({
      version: '1.0',
      title: 'Exam-ready',
      gated: false,
    })
  })
})

import { payOnce, statusReward } from './rewards'
import { defaultState } from './state'

describe('one-off module rewards', () => {
  // the daily board may hold a "turn a module green" quest, which pays its own XP
  beforeEach(() => void vi.useFakeTimers({ now: new Date(2026, 11, 15, 12) }))
  afterEach(() => void vi.useRealTimers())
  it('pays 100 XP once when a module first turns green', () => {
    const before = {
      ...defaultState(),
      quests: { day: '2026-12-15', list: [] },
      lessons: { m: { card: 5, done: true } },
    }
    const after = {
      ...before,
      runs: [{ id: 'r', kind: 'unit', module: 'm', at: 1, total: 10, right: 8, ms: 1 }],
      modStats: { m: { n: 10, right: 8 } },
    }
    const gain = statusReward(before, after, 'm')
    expect(gain).toEqual({ xp: 100, reason: 'build passing' })
    const paid = payOnce(after, 'green:m', 100)
    expect(paid.xp).toBe(100)
    expect(payOnce(paid, 'green:m', 100).xp).toBe(100)
    expect(statusReward(before, paid, 'm')).toBeNull()
  })
})
