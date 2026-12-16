import { describe, expect, it } from 'vitest'
import { questionById } from '../content'
import type { Section } from '../content/types'
import { seeded } from '../quiz/engine'
import { buildMock, goTo, pick, scoreMock, sectionCounts, timeLeft, toggleFlag } from './mock'
import { defaultState } from './state'

describe('mock engine', () => {
  it('splits sections by weight and moves shortfalls elsewhere', () => {
    const order = ['verbal', 'quant', 'analytical'] as Section[]
    const w = { verbal: 40, quant: 40, analytical: 20 }
    expect(sectionCounts(w, 100, { verbal: 99, quant: 99, analytical: 99 }, order)).toEqual({
      verbal: 40,
      quant: 40,
      analytical: 20,
    })
    expect(sectionCounts(w, 100, { verbal: 0, quant: 99, analytical: 99 }, order)).toEqual({
      verbal: 0,
      quant: 80,
      analytical: 20,
    })
  })
  it('builds a full paper in exam section order with no duplicates', () => {
    const m = buildMock(defaultState(), 'full', 0, seeded(1))
    expect(m.items).toHaveLength(100)
    expect(new Set(m.items.map((x) => x.qid)).size).toBe(100)
    const order = m.items.map((x) => x.section)
    expect(order.indexOf('analytical')).toBeGreaterThan(order.lastIndexOf('quant'))
    expect(m.endsAt - m.startedAt).toBe(120 * 60_000)
    const canary = buildMock(defaultState(), 'canary', 0, seeded(2))
    expect(canary.items).toHaveLength(50)
    expect(canary.endsAt).toBe(60 * 60_000)
  })
  it('prefers hand-verified questions over AI ones', () => {
    const ai = Array.from({ length: 30 }, (_, i) => ({
      ...questionById('percent-q1')!,
      id: `ai-${i}`,
      source: 'ai' as const,
    }))
    const m = buildMock({ ...defaultState(), aiBank: ai }, 'canary', 0, seeded(3))
    expect(m.items.some((x) => x.qid.startsWith('ai-'))).toBe(false)
  })
  it('excludes reported questions', () => {
    const m = buildMock({ ...defaultState(), reported: { 'percent-q1': 1 } }, 'full', 0, seeded(4))
    expect(m.items.map((x) => x.qid)).not.toContain('percent-q1')
  })
  it('tracks time per question, flags, and scores at the end', () => {
    let m = buildMock(defaultState(), 'canary', 0, seeded(5))
    const q0 = questionById(m.items[0].qid)!
    m = pick(m, q0.answer)
    m = toggleFlag(m)
    m = goTo(m, 1, 30_000)
    m = pick(m, (questionById(m.items[1].qid)!.answer + 1) % 4)
    m = goTo(m, 0, 40_000)
    expect(timeLeft(m, 40_000)).toBe(60 * 60_000 - 40_000)
    const r = scoreMock(m, questionById, 50_000)
    expect(r.items[0]).toMatchObject({ correct: true, flagged: true, ms: 40_000 })
    expect(r.items[1]).toMatchObject({ correct: false, ms: 10_000 })
    expect(r.right).toBe(1)
    expect(r.score).toBe(2)
    expect(r.used).toBe(50_000)
  })
})
