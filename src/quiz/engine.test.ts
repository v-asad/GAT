import { describe, expect, it } from 'vitest'
import type { Question } from '../content/types'
import {
  advance,
  answerCurrent,
  isOver,
  runResult,
  seeded,
  shuffle,
  skipCurrent,
  startRun,
} from './engine'

const mkq = (id: string, answer: 0 | 1 | 2 | 3 = 2): Question => ({
  id,
  module: 'm',
  diff: 1,
  q: id,
  options: ['a', 'b', 'c', 'd'],
  answer,
  explain: 'x',
})
const qs = [mkq('q1'), mkq('q2', 0), mkq('q3', 3)]

describe('question engine', () => {
  it('shuffles without losing items and is deterministic with a seed', () => {
    const a = shuffle([1, 2, 3, 4, 5], seeded(7))
    expect([...a].sort()).toEqual([1, 2, 3, 4, 5])
    expect(shuffle([1, 2, 3, 4, 5], seeded(7))).toEqual(a)
  })
  it('keeps the correct answer tracked through option shuffling', () => {
    const run = startRun('unit', qs, { now: 0, rng: seeded(3) })
    for (const item of run.items) {
      const q = qs.find((x) => x.id === item.qid)!
      expect([...item.order].sort()).toEqual([0, 1, 2, 3])
      // picking the displayed position that maps to q.answer is correct
      const pos = item.order.indexOf(q.answer)
      const r = answerCurrent({ ...run, i: run.items.indexOf(item) }, q, item.order[pos], 10)
      expect(r.items[run.items.indexOf(item)].correct).toBe(true)
    }
  })
  it('measures time per question and summarises the run', () => {
    let run = startRun('unit', qs, { now: 1000, shuffleQuestions: false })
    run = answerCurrent(run, qs[0], 2, 4000) // right, 3s
    run = answerCurrent(run, qs[0], 1, 9000) // ignored repeat
    run = advance(run, 5000)
    run = answerCurrent(run, qs[1], 1, 12000) // wrong, 7s
    run = advance(run, 12000)
    run = skipCurrent(run, 13000) // skipped, 1s
    run = advance(run, 13000)
    expect(isOver(run)).toBe(true)
    expect(run.items.map((x) => x.ms)).toEqual([3000, 7000, 1000])
    expect(runResult(run)).toEqual({
      total: 3,
      answered: 3,
      right: 1,
      wrong: 2,
      accuracy: 1 / 3,
      ms: 11000,
    })
  })
  it('ignores answers for a question that is not current', () => {
    const run = startRun('unit', qs, { now: 0, shuffleQuestions: false })
    expect(answerCurrent(run, qs[1], 0)).toBe(run)
  })
})
