import { describe, expect, it } from 'vitest'
import { syncLocalContent, unitPool, questionById } from '../content'
import { generationPrompt, reconcile, type Draft } from './generate'

const d = (over: Partial<Draft> = {}): Draft => ({
  passage: '',
  q: 'What is 10% of 50?',
  options: ['4', '5', '6', '7'],
  answer: 1,
  explain: '0.1 × 50 = 5.',
  ...over,
})

describe('AI generator', () => {
  it('asks for GAT-style questions with lesson context', () => {
    const p = generationPrompt('percent', 3, 5)
    expect(p).toMatch(/5 original multiple-choice questions/)
    expect(p).toMatch(/Difficulty: hard/)
    expect(p).toMatch(/Successive changes/)
  })
  it('keeps matches and drops blind re-check mismatches and invalid drafts', () => {
    const r = reconcile(
      'percent',
      2,
      [d(), d({ q: 'Two?', answer: 2 }), d({ q: 'Bad', options: ['1', '1', '2', '3'] })],
      [1, 0, 0],
      'x',
    )
    expect(r.kept.map((q) => q.id)).toEqual(['ai-percent-x-0'])
    expect(r.kept[0]).toMatchObject({ source: 'ai', module: 'percent', diff: 2 })
    expect(r.kept[0]).not.toHaveProperty('passage')
    expect(r.dropped.map((x) => x.reason)).toEqual([
      'blind re-check got a different answer',
      'duplicate options',
    ])
  })
  it('saved AI questions join the unit-test pool', () => {
    const { kept } = reconcile('percent', 1, [d()], [1], 'y')
    syncLocalContent(kept, {})
    expect(unitPool('percent').map((q) => q.id)).toContain('ai-percent-y-0')
    expect(questionById('ai-percent-y-0')).toBeDefined()
    syncLocalContent([], {})
    expect(questionById('ai-percent-y-0')).toBeUndefined()
  })
})
