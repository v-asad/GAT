import { describe, expect, it } from 'vitest'
import { readiness } from './readiness'
import { defaultState, type AppState } from './state'

const withStats = (n: number, rate: number): AppState => ({
  ...defaultState(),
  modStats: {
    percent: { n, right: Math.round(n * rate) },
    series: { n, right: Math.round(n * rate) },
    vocab: { n, right: Math.round(n * rate) },
  },
})

describe('readiness projection', () => {
  it('starts at 50% with a wide range', () => {
    const r = readiness(defaultState())
    expect(r.score).toBe(50)
    expect(r.high - r.low).toBeGreaterThan(30)
  })
  it('moves toward real accuracy and narrows with more answers', () => {
    const few = readiness(withStats(10, 0.9))
    const many = readiness(withStats(200, 0.9))
    expect(few.score).toBeGreaterThan(70)
    expect(many.score).toBeGreaterThanOrEqual(88)
    expect(many.high - many.low).toBeLessThan(few.high - few.low)
    expect(many.low).toBeLessThanOrEqual(many.score)
    expect(many.high).toBeGreaterThanOrEqual(many.score)
  })
  it('weights sections by the settings', () => {
    const s: AppState = {
      ...defaultState(),
      settings: { ...defaultState().settings, sections: { verbal: 0, quant: 100, analytical: 0 } },
      modStats: { percent: { n: 100, right: 100 }, vocab: { n: 100, right: 0 } },
    }
    expect(readiness(s).score).toBe(98)
  })
})
