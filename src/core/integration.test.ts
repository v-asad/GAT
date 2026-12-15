import { describe, expect, it } from 'vitest'
import { seeded } from '../quiz/engine'
import { buildIntegration, greenModules, integrationUnlocked } from './integration'
import { defaultState, type AppState } from './state'

const green = (ids: string[]): AppState => ({
  ...defaultState(),
  lessons: Object.fromEntries(ids.map((id) => [id, { card: 5, done: true }])),
  runs: ids.map((id) => ({ id, kind: 'unit', module: id, at: 1, total: 10, right: 9, ms: 1 })),
})

describe('integration tests', () => {
  it('unlocks at 2 green modules', () => {
    expect(integrationUnlocked(green(['percent']))).toBe(false)
    expect(integrationUnlocked(green(['percent', 'ratio']))).toBe(true)
    expect(greenModules(green(['percent', 'ratio']))).toEqual(['percent', 'ratio'])
  })
  it('mixes modules evenly', () => {
    const qs = buildIntegration(green(['percent', 'ratio', 'series']), 15, 0, seeded(4))
    expect(qs).toHaveLength(15)
    const count = (m: string) => qs.filter((q) => q.module === m).length
    expect([count('percent'), count('ratio'), count('series')]).toEqual([5, 5, 5])
    expect(new Set(qs.map((q) => q.id)).size).toBe(15)
  })
})
