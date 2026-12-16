import { describe, expect, it } from 'vitest'
import { BANK, MODULES } from '.'
import type { Module, Question } from './types'
import { validateContent, validateQuestion } from './validate'

const q = (over: Partial<Question> = {}): Question => ({
  id: 'x1',
  module: 'm',
  diff: 1,
  q: '1 + 1?',
  options: ['1', '2', '3', '4'],
  answer: 1,
  explain: '1 + 1 = 2',
  ...over,
})
const mod = (checks: Question[]): Module => ({
  id: 'm',
  section: 'quant',
  title: 'M',
  blurb: 'b',
  cards: (['concept', 'example', 'shortcut', 'trap'] as const).map((kind) => ({
    kind,
    title: kind,
    body: 'x',
  })),
  checks,
})

describe('content validation', () => {
  it('accepts a valid question', () => expect(validateQuestion(q())).toEqual([]))
  it('rejects wrong option counts, duplicates and bad answers', () => {
    expect(validateQuestion(q({ options: ['1', '2', '3'] as never }))).not.toEqual([])
    expect(validateQuestion(q({ options: ['1', '1', '3', '4'] }))).not.toEqual([])
    expect(validateQuestion(q({ answer: 4 as never }))).not.toEqual([])
  })
  it('rejects duplicate ids, unknown modules and missing cards', () => {
    const m = mod([q({ id: 'c1' }), q({ id: 'c2' })])
    expect(validateContent([m], [q({ id: 'b1' })])).toEqual([])
    expect(validateContent([m], [q({ id: 'c1' })]).join()).toMatch(/duplicate/)
    expect(validateContent([m], [q({ id: 'b2', module: 'nope' })]).join()).toMatch(/unknown/)
    expect(validateContent([{ ...m, cards: [] }], []).join()).toMatch(/no concept card/)
  })
  it('the shipped content is valid', () => {
    expect(validateContent(MODULES, BANK)).toEqual([])
  })
})

describe('shipped modules', () => {
  it('has the 10 Quant modules', () => {
    expect(MODULES.filter((m) => m.section === 'quant').map((m) => m.id)).toEqual([
      'percent',
      'ratio',
      'algebra',
      'work',
      'speed',
      'geometry',
      'numbers',
      'stats',
      'probability',
      'data',
    ])
  })
})

describe('Quant bank', () => {
  it('has 80+ questions, at least 8 per module, across all three difficulties', () => {
    const quant = BANK.filter((q) => MODULES.find((m) => m.id === q.module)?.section === 'quant')
    expect(quant.length).toBeGreaterThanOrEqual(80)
    for (const m of MODULES.filter((x) => x.section === 'quant')) {
      const qs = quant.filter((q) => q.module === m.id)
      expect(qs.length, m.id).toBeGreaterThanOrEqual(8)
      expect(new Set(qs.map((q) => q.diff)), m.id).toEqual(new Set([1, 2, 3]))
    }
  })
})

describe('Analytical content', () => {
  it('has 5 lessons and 40+ questions including puzzle sets', () => {
    const mods = MODULES.filter((m) => m.section === 'analytical')
    expect(mods.map((m) => m.id)).toEqual([
      'arrangement',
      'critical',
      'series',
      'logic',
      'direction',
    ])
    const qs = BANK.filter((q) => mods.some((m) => m.id === q.module))
    expect(qs.length).toBeGreaterThanOrEqual(40)
    expect(qs.filter((q) => q.passage).length).toBeGreaterThanOrEqual(6)
  })
})

describe('Verbal content', () => {
  it('has 5 lessons and 40+ questions including passages', () => {
    const mods = MODULES.filter((m) => m.section === 'verbal')
    expect(mods.map((m) => m.id)).toEqual(['analogies', 'vocab', 'sentence', 'grammar', 'reading'])
    const qs = BANK.filter((q) => mods.some((m) => m.id === q.module))
    expect(qs.length).toBeGreaterThanOrEqual(40)
    expect(qs.filter((q) => q.passage).length).toBeGreaterThanOrEqual(8)
  })
})

describe('NAT-IE subjects', () => {
  it.each(['physics', 'chemistry', 'maths'])(
    '%s has 5 lessons and 8 bank questions each, at every difficulty',
    (sec) => {
      const mods = MODULES.filter((m) => m.section === sec)
      expect(mods).toHaveLength(5)
      for (const m of mods) {
        const qs = BANK.filter((q) => q.module === m.id)
        expect(qs, m.id).toHaveLength(8)
        expect(new Set(qs.map((q) => q.diff)), m.id).toEqual(new Set([1, 2, 3]))
      }
    },
  )
})
