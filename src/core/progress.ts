import type { Module } from '../content/types'
import type { AppState } from './state'

/**
 * Build status of a module, CI style.
 * new → reading → untested (lesson done) → failing / flaky / passing / lts (from unit tests).
 */
export type BuildStatus = 'new' | 'reading' | 'untested' | 'failing' | 'flaky' | 'passing' | 'lts'

export const STATUS_LABEL: Record<BuildStatus, string> = {
  new: 'not started',
  reading: 'reading',
  untested: 'untested',
  failing: 'failing',
  flaky: 'flaky',
  passing: 'passing',
  lts: 'LTS',
}

export const STATUS_TONE = {
  new: 'default',
  reading: 'learn',
  untested: 'review',
  failing: 'fail',
  flaky: 'xp',
  passing: 'pass',
  lts: 'pass',
} as const

export function lessonDone(s: AppState, moduleId: string): boolean {
  return !!s.lessons[moduleId]?.done
}

export function moduleStatus(s: AppState, moduleId: string): BuildStatus {
  const l = s.lessons[moduleId]
  if (!l) return 'new'
  if (!l.done) return 'reading'
  return 'untested'
}

/** Share of the lesson read, 0 to 1. */
export function lessonProgress(s: AppState, m: Module): number {
  const l = s.lessons[m.id]
  if (!l) return 0
  if (l.done) return 1
  return Math.min(1, l.card / (m.cards.length + 1))
}

/** Unit tests for a module unlock once its lesson is complete. */
export const testsUnlocked = lessonDone
