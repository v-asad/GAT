import { describe, expect, it } from 'vitest'
import type { MockResult } from './mock'
import { postmortem } from './postmortem'

const item = (qid: string, ms: number, correct: boolean, flagged = false) => ({
  qid,
  section: 'quant' as const,
  picked: 0,
  flagged,
  ms,
  correct,
})

describe('postmortem', () => {
  it('finds the slowest, flagged accuracy and weakest modules', () => {
    const r: MockResult = {
      id: 'm',
      kind: 'canary',
      at: 0,
      score: 50,
      right: 2,
      total: 4,
      sections: {},
      used: 1,
      auto: false,
      items: [
        item('percent-q1', 10_000, true, true),
        item('percent-q2', 90_000, false, true),
        item('ratio-q1', 30_000, false),
        item('ratio-q2', 20_000, true),
      ],
    }
    const pm = postmortem(r)
    expect(pm.slowest.map((x) => x.qid)).toEqual([
      'percent-q2',
      'ratio-q1',
      'ratio-q2',
      'percent-q1',
    ])
    expect(pm.flagged).toEqual({ total: 2, right: 1 })
    expect(pm.avgMs).toBe(37_500)
    expect(pm.weak.map((w) => w.module)).toEqual(['percent', 'ratio'])
  })
})
