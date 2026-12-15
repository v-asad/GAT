import { describe, expect, it } from 'vitest'
import { recordRun } from './answers'
import { defaultState } from './state'
import { markSprint, uptime } from './streak'

const day = (d: number, h = 12) => new Date(2026, 11, d, h)

describe('uptime streak', () => {
  it('grows on consecutive local days and ignores repeats in a day', () => {
    let s = markSprint(defaultState(), day(13))
    s = markSprint(s, day(13, 23))
    expect(s.streak.days).toBe(1)
    s = markSprint(s, day(14, 0))
    s = markSprint(s, day(15, 9))
    expect(s.streak).toEqual({ days: 3, best: 3, last: '2026-12-15' })
    expect(uptime(s, day(15))).toBe(3)
    expect(uptime(s, day(16))).toBe(3) // still alive until the day is over
  })
  it('breaks after a missed day', () => {
    let s = markSprint(markSprint(defaultState(), day(10)), day(11))
    expect(uptime(s, day(13))).toBe(0)
    s = markSprint(s, day(13))
    expect(s.streak).toMatchObject({ days: 1, best: 2 })
  })
  it('finishing a run counts as a sprint', () => {
    const s = recordRun(defaultState(), {
      id: 'r',
      kind: 'unit',
      at: day(15).getTime(),
      total: 10,
      right: 5,
      ms: 1,
    })
    expect(s.streak.days).toBe(1)
  })
})
