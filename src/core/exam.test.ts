import { describe, expect, it } from 'vitest'
import { seeded } from '../quiz/engine'
import { buildDiagnostic } from './diagnostic'
import { EXAMS, examModules, weightsOf } from './exam'
import { buildMock } from './mock'
import { buildPlan } from './plan'
import { readiness } from './readiness'
import { defaultState, migrate, type AppState } from './state'

const nat = (): AppState => {
  const s = defaultState()
  return { ...s, settings: { ...s.settings, exam: 'nat-ie' } }
}

describe('exam profiles', () => {
  it('weights add up to the paper length for every exam', () => {
    for (const e of Object.values(EXAMS)) {
      expect(Object.values(e.weights).reduce((a, b) => a + b, 0)).toBe(e.total)
      expect(e.mocks.full.n).toBe(e.total)
      expect(Object.keys(e.weights).sort()).toEqual([...e.order].sort())
    }
  })
  it('data saved before exams existed loads as GAT and keeps its weights', () => {
    const s = migrate({
      schema: 1,
      xp: 50,
      settings: { gatType: 'B', sections: { verbal: 50, quant: 40, analytical: 10 } },
    })
    expect(s.settings.exam).toBe('gat')
    expect(s.xp).toBe(50)
    expect(weightsOf(s)).toEqual({ verbal: 50, quant: 40, analytical: 10 })
  })
  it('keeps NAT subjects out of GAT', () => {
    const subjects = ['physics', 'chemistry', 'maths']
    const s = defaultState()
    expect(examModules(s)).toHaveLength(20)
    expect(buildMock(s, 'full', 0, seeded(1)).items.some((i) => subjects.includes(i.section))).toBe(
      false,
    )
    expect(Object.keys(readiness(s).sections)).toEqual(['verbal', 'quant', 'analytical'])
  })
  it('builds a 90-question NAT paper in 120 minutes and a 45-question canary', () => {
    const m = buildMock(nat(), 'full', 0, seeded(1))
    expect(m.items).toHaveLength(90)
    expect(new Set(m.items.map((i) => i.qid)).size).toBe(90)
    expect(m.endsAt).toBe(120 * 60_000)
    expect(buildMock(nat(), 'canary', 0, seeded(2)).items).toHaveLength(45)
  })
  it('NAT plan and diagnostic reach every NAT module', () => {
    const ids = examModules(nat()).map((m) => m.id)
    const planned = new Set(buildPlan(nat()).flatMap((d) => d.blocks.map((b) => b.module)))
    for (const id of ids) expect(planned.has(id), id).toBe(true)
    // with one day left, the first six lessons cover all six sections
    const eve = { ...nat(), settings: { ...nat().settings, examDate: '2026-12-17' } }
    const first = buildPlan(eve, new Date(2026, 11, 16))[0].blocks.filter(
      (b) => b.kind === 'lesson',
    )
    const secs = first
      .slice(0, 6)
      .map((b) => examModules(eve).find((m) => m.id === b.module)!.section)
    expect(secs).toEqual(EXAMS['nat-ie'].order)
    const tested = new Set(buildDiagnostic(nat(), undefined, seeded(3)).map((q) => q.module))
    expect(tested.size).toBe(ids.length)
  })
})
