import { describe, expect, it } from 'vitest'
import { ensureQuests, makeQuests, questEvent } from './quests'
import { defaultState, type AppState } from './state'

const day = (d: number, h = 10) => new Date(2026, 11, d, h)

describe('daily quests', () => {
  it('makes 3 quests a day, the first aimed at the weakest area', () => {
    const fresh = makeQuests(defaultState(), day(15))
    expect(fresh.list).toHaveLength(3)
    expect(fresh.list[0]).toMatchObject({ kind: 'lesson', module: 'percent' })
    const s: AppState = {
      ...defaultState(),
      lessons: { percent: { card: 5, done: true }, ratio: { card: 5, done: true } },
      modStats: { percent: { n: 10, right: 9 }, ratio: { n: 10, right: 2 } },
    }
    expect(makeQuests(s, day(15)).list[0]).toMatchObject({ kind: 'module', module: 'ratio' })
  })
  it('resets at local midnight', () => {
    const s = ensureQuests(defaultState(), day(15, 23))
    expect(ensureQuests(s, day(15, 23))).toBe(s)
    expect(ensureQuests(s, day(16, 0)).quests!.day).toBe('2026-12-16')
  })
  it('tracks progress live and pays 75 XP once per quest', () => {
    let s = ensureQuests(defaultState(), day(15))
    s = {
      ...s,
      quests: {
        day: '2026-12-15',
        list: [{ id: 'a', kind: 'correct', target: 2, progress: 0, done: false }],
      },
    }
    const ans = { type: 'answer' as const, module: 'percent', correct: true, ms: 1000, combo: 1 }
    s = questEvent(s, ans, day(15))
    expect(s.quests!.list[0].progress).toBe(1)
    s = questEvent(s, ans, day(15))
    expect(s.quests!.list[0].done).toBe(true)
    expect(s.xp).toBe(75)
    s = questEvent(s, ans, day(15))
    expect(s.xp).toBe(75)
  })
})
