import { describe, expect, it } from 'vitest'
import type { Question } from '../content/types'
import { seeded } from '../quiz/engine'
import type { Bug } from './bugs'
import { allocate, climb, errorWeight, pickQuestions } from './picker'
import { defaultState, type AppState } from './state'

const q = (id: string, diff: 1 | 2 | 3 = 1, module = 'm'): Question => ({
  id,
  module,
  diff,
  q: id,
  options: ['a', 'b', 'c', 'd'],
  answer: 0,
  explain: 'e',
})
const bug = (qid: string): Bug => ({
  qid,
  module: 'm',
  createdAt: 0,
  misses: 1,
  clean: 0,
  box: 0,
  due: 0,
  session: 1,
})
const seen = (last: number) => ({ n: 1, right: 1, streak: 1, last, lastRight: true })

describe('difficulty ladder', () => {
  it('raises after 3 correct and lowers after 2 wrong', () => {
    let l = climb(undefined, true)
    l = climb(l, true)
    expect(l.level).toBe(1)
    l = climb(l, true)
    expect(l.level).toBe(2)
    l = climb(l, false)
    expect(l.level).toBe(2)
    l = climb(l, false)
    expect(l.level).toBe(1)
    expect(climb(climb({ level: 1, up: 0, down: 0 }, false), false).level).toBe(1)
    expect(climb({ level: 3, up: 2, down: 0 }, true).level).toBe(3)
  })
})

describe('adaptive picker', () => {
  it('orders due bugs, then unseen, then stalest', () => {
    const pool = [q('old'), q('older'), q('new'), q('bugged')]
    const s: AppState = {
      ...defaultState(),
      history: { old: seen(50), older: seen(10), bugged: seen(99) },
      bugs: { bugged: bug('bugged') },
    }
    expect(pickQuestions(pool, 4, s, 100, seeded(1)).map((x) => x.id)).toEqual([
      'bugged',
      'new',
      'older',
      'old',
    ])
  })
  it('prefers the module difficulty level within a tier', () => {
    const pool = [q('e', 1), q('m', 2), q('h', 3)]
    const s = { ...defaultState(), ladder: { m: { level: 3 as const, up: 0, down: 0 } } }
    expect(pickQuestions(pool, 2, s, 0, seeded(2)).map((x) => x.id)).toEqual(['h', 'm'])
  })
  it('weights modules by Bayesian error rate', () => {
    const s = { ...defaultState(), modStats: { a: { n: 8, right: 8 }, b: { n: 8, right: 0 } } }
    expect(errorWeight(s, 'a')).toBeCloseTo(0.1)
    expect(errorWeight(s, 'b')).toBeCloseTo(0.9)
    expect(errorWeight(s, 'unseen')).toBe(0.5)
    const w = allocate(['a', 'b'], 10, s, true)
    expect(w.a + w.b).toBe(10)
    expect(w.b).toBeGreaterThan(w.a)
    expect(w.a).toBeGreaterThanOrEqual(1)
  })
  it('splits evenly when not weighted', () => {
    expect(allocate(['a', 'b', 'c'], 10, defaultState())).toEqual({ a: 4, b: 3, c: 3 })
  })
})
