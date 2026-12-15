import { describe, expect, it } from 'vitest'
import { blockDone, buildPlan } from './plan'
import { defaultState, type AppState } from './state'

const at = (date: string | null): AppState => ({
  ...defaultState(),
  settings: { ...defaultState().settings, examDate: date },
})
const now = new Date(2026, 11, 14, 9)

describe('study plan', () => {
  it('covers every unread module before the eve, with mocks at the end', () => {
    const plan = buildPlan(at('2026-12-17'), now)
    expect(plan.map((d) => d.label)).toEqual(['Today', 'Day 2', 'Exam eve'])
    const lessons = plan.flatMap((d) => d.blocks).filter((b) => b.kind === 'lesson')
    expect(lessons).toHaveLength(20)
    expect(plan[1].blocks.some((b) => b.kind === 'canary')).toBe(true)
    expect(plan[2].blocks.some((b) => b.kind === 'full')).toBe(true)
  })
  it('adapts to the days left', () => {
    expect(buildPlan(at('2026-12-21'), now)).toHaveLength(7)
    expect(buildPlan(at('2026-12-15'), now)).toHaveLength(1)
    expect(buildPlan(at(null), now)).toHaveLength(3)
    const one = buildPlan(at('2026-12-15'), now)[0].blocks.map((b) => b.kind)
    expect(one).toContain('canary')
  })
  it('ticks blocks off from recorded work or by hand', () => {
    const plan = buildPlan(at('2026-12-17'), now)
    const day = plan[0]
    const test = day.blocks.find((b) => b.kind === 'test')!
    const s: AppState = {
      ...at('2026-12-17'),
      runs: [
        {
          id: 'r',
          kind: 'unit',
          module: test.module,
          at: now.getTime(),
          total: 10,
          right: 5,
          ms: 1,
        },
      ],
    }
    expect(blockDone(s, day.date, test)).toBe(true)
    const squash = day.blocks.find((b) => b.kind === 'squash')!
    expect(blockDone(s, day.date, squash)).toBe(false)
    expect(blockDone({ ...s, planTicks: { [squash.id]: true } }, day.date, squash)).toBe(true)
  })
})
