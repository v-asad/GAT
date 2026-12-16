import { examModules } from './exam'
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

export const PASS_RATE = 0.8
export const FAIL_RATE = 0.5
export const LTS_RATE = 0.9
export const LTS_MIN_ANSWERS = 20

/** Most recent unit-test run for a module. */
export function lastUnitRun(s: AppState, moduleId: string) {
  for (let i = s.runs.length - 1; i >= 0; i--) {
    const r = s.runs[i]
    if (r.kind === 'unit' && r.module === moduleId) return r
  }
  return undefined
}

/**
 * - new / reading: lesson not finished
 * - untested: lesson done, no unit-test run yet
 * - failing: last run under 50%
 * - flaky: last run 50–79%
 * - passing: last run 80% or more
 * - lts: passing, and 90%+ accuracy over 20+ answers in the module
 */
export function moduleStatus(s: AppState, moduleId: string): BuildStatus {
  const l = s.lessons[moduleId]
  if (!l) return 'new'
  if (!l.done) return 'reading'
  const run = lastUnitRun(s, moduleId)
  if (!run) return 'untested'
  const acc = run.total ? run.right / run.total : 0
  if (acc < FAIL_RATE) return 'failing'
  if (acc < PASS_RATE) return 'flaky'
  // a mock miss after the last unit run knocks a green module down to flaky
  if ((s.flakyAt[moduleId] ?? 0) > run.at) return 'flaky'
  const st = s.modStats[moduleId]
  if (st && st.n >= LTS_MIN_ANSWERS && st.right / st.n >= LTS_RATE) return 'lts'
  return 'passing'
}

export const isGreen = (st: BuildStatus) => st === 'passing' || st === 'lts'

/** Accuracy over every answer in a module, or null with no answers. */
export function moduleAccuracy(s: AppState, moduleId: string): number | null {
  const st = s.modStats[moduleId]
  return st && st.n ? st.right / st.n : null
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

/** The next module worth testing: unlocked but not green, else the next lesson to read. */
export function nextModule(s: AppState, after: string): { id: string; test: boolean } | null {
  const mods = examModules(s)
  const start = mods.findIndex((m) => m.id === after)
  const order = [...mods.slice(start + 1), ...mods.slice(0, start)]
  const t = order.find((m) => testsUnlocked(s, m.id) && !isGreen(moduleStatus(s, m.id)))
  if (t) return { id: t.id, test: true }
  const l = order.find((m) => !testsUnlocked(s, m.id))
  return l ? { id: l.id, test: false } : null
}
