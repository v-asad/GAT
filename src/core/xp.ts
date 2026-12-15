import type { Difficulty } from '../content/types'

/** Every XP reward rule in one place. Wrong answers never subtract XP. */
export const XP = {
  base: { 1: 10, 2: 20, 3: 30 } as Record<Difficulty, number>,
  speedBonus: 5,
  speedLimitMs: 60_000,
  bug: 25,
  lesson: 50,
  moduleGreen: 100,
  lts: 200,
  quest: 75,
  mockPerPoint: 5,
} as const

export type XpEvent =
  | {
      type: 'answer'
      diff: Difficulty
      correct: boolean
      ms: number
    }
  | { type: 'bug' }
  | { type: 'lesson' }
  | { type: 'module-green' }
  | { type: 'lts' }
  | { type: 'quest' }
  | { type: 'mock'; score: number }

/** XP for one event. Pure, so every rule is unit tested. */
export function xpFor(e: XpEvent): number {
  switch (e.type) {
    case 'answer': {
      if (!e.correct) return 0
      return XP.base[e.diff] + (e.ms < XP.speedLimitMs ? XP.speedBonus : 0)
    }
    case 'bug':
      return XP.bug
    case 'lesson':
      return XP.lesson
    case 'module-green':
      return XP.moduleGreen
    case 'lts':
      return XP.lts
    case 'quest':
      return XP.quest
    case 'mock':
      return Math.max(0, Math.round(e.score)) * XP.mockPerPoint
  }
}
