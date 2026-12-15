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
  /** Answering the same question again within this window pays only repeatRate. */
  repeatWindowMs: 24 * 60 * 60 * 1000,
  repeatRate: 0.25,
  /** Using a hint before answering halves the XP. */
  hintRate: 0.5,
  /** [answers in a row, multiplier], highest first. */
  combo: [
    [10, 3],
    [6, 2],
    [3, 1.5],
  ] as const,
} as const

/** XP multiplier for a run of `inRow` correct answers (including the current one). */
export function comboMultiplier(inRow: number): number {
  for (const [n, m] of XP.combo) if (inRow >= n) return m
  return 1
}

export type XpEvent =
  | {
      type: 'answer'
      diff: Difficulty
      correct: boolean
      ms: number
      /** Correct answers in a row, including this one. */
      combo?: number
      /** Answered this question within the last 24 hours. */
      repeat?: boolean
      /** Used a hint before answering. */
      hinted?: boolean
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
      const raw = XP.base[e.diff] + (e.ms < XP.speedLimitMs ? XP.speedBonus : 0)
      const decay = (e.repeat ? XP.repeatRate : 1) * (e.hinted ? XP.hintRate : 1)
      return Math.round(raw * comboMultiplier(e.combo ?? 1) * decay)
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
