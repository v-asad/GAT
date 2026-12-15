import { describe, expect, it } from 'vitest'
import type { Bug } from './bugs'
import { dueBugs, dueLabel, isDue, reschedule, touchSession } from './leitner'
import { defaultState } from './state'

const MIN = 60_000
const bug = (over: Partial<Bug> = {}): Bug => ({
  qid: 'q',
  module: 'm',
  createdAt: 0,
  misses: 1,
  clean: 0,
  box: 0,
  due: 0,
  session: 1,
  ...over,
})

describe('Leitner scheduler', () => {
  it('moves up a box on correct and back to box 0 on a miss', () => {
    let b = reschedule(bug(), false, 0, 1)
    expect(b).toMatchObject({ box: 0, due: 10 * MIN })
    b = reschedule(b, true, 0, 1)
    expect(b).toMatchObject({ box: 1, due: 60 * MIN })
    b = reschedule(b, true, 0, 1)
    expect(b.box).toBe(2)
    b = reschedule(b, true, 0, 1)
    expect(b).toMatchObject({ box: 3, due: 24 * 60 * MIN })
    expect(reschedule(b, true, 0, 1).box).toBe(3)
    expect(reschedule(b, false, 0, 1).box).toBe(0)
  })
  it('box 2 is due in the next session, not by time', () => {
    const b = reschedule(bug({ box: 1 }), true, 0, 4)
    expect(isDue(b, 10 ** 12, 4)).toBe(false)
    expect(isDue(b, 0, 5)).toBe(true)
  })
  it('lists open due bugs, most overdue first', () => {
    const s = {
      ...defaultState(),
      bugs: {
        a: bug({ qid: 'a', due: 50 }),
        b: bug({ qid: 'b', due: 10 }),
        c: bug({ qid: 'c', due: 999_999 }),
        d: bug({ qid: 'd', due: 0, squashedAt: 5 }),
      },
    }
    expect(dueBugs(s, 100).map((x) => x.qid)).toEqual(['b', 'a'])
  })
  it('labels due times', () => {
    expect(dueLabel(bug({ due: 0 }), 5, 1)).toBe('due now')
    expect(dueLabel(bug({ due: 25 * MIN }), 0, 1)).toBe('in 25 min')
    expect(dueLabel(bug({ box: 1, due: 3 * 60 * MIN }), 0, 1)).toBe('in 3 h')
    expect(dueLabel(bug({ box: 2 }), 0, 1)).toBe('next session')
    expect(dueLabel(bug({ box: 3, due: 24 * 60 * MIN }), 0, 1)).toBe('tomorrow')
  })
  it('starts a new session after 30 idle minutes', () => {
    let s = touchSession(defaultState(), 1000)
    expect(s.session).toBe(1)
    s = touchSession(s, 1000 + 10 * MIN)
    expect(s.session).toBe(1)
    s = touchSession(s, 1000 + 45 * MIN)
    expect(s.session).toBe(2)
  })
})
