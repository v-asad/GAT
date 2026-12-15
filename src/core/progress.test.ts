import { describe, expect, it } from 'vitest'
import { moduleStatus } from './progress'
import { defaultState, type AppState } from './state'

const run = (right: number, total = 10) => ({
  id: String(Math.random()),
  kind: 'unit',
  module: 'm',
  at: 1,
  total,
  right,
  ms: 1,
})
const withRuns = (runs: ReturnType<typeof run>[], n = 10, r = 8): AppState => ({
  ...defaultState(),
  lessons: { m: { card: 5, done: true } },
  runs,
  modStats: { m: { n, right: r } },
})

describe('module build status', () => {
  it('follows the lesson before any run', () => {
    const s = defaultState()
    expect(moduleStatus(s, 'm')).toBe('new')
    expect(moduleStatus({ ...s, lessons: { m: { card: 1, done: false } } }, 'm')).toBe('reading')
    expect(moduleStatus(withRuns([]), 'm')).toBe('untested')
  })
  it('uses the last run: failing under 50%, flaky under 80%, passing at 80%', () => {
    expect(moduleStatus(withRuns([run(4)]), 'm')).toBe('failing')
    expect(moduleStatus(withRuns([run(5)]), 'm')).toBe('flaky')
    expect(moduleStatus(withRuns([run(7)]), 'm')).toBe('flaky')
    expect(moduleStatus(withRuns([run(3), run(8)]), 'm')).toBe('passing')
    expect(moduleStatus(withRuns([run(10), run(6)]), 'm')).toBe('flaky')
  })
  it('promotes to LTS at 90% over 20+ answers', () => {
    expect(moduleStatus(withRuns([run(9)], 19, 19), 'm')).toBe('passing')
    expect(moduleStatus(withRuns([run(9)], 20, 18), 'm')).toBe('lts')
    expect(moduleStatus(withRuns([run(9)], 20, 17), 'm')).toBe('passing')
  })
})
