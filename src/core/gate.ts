import { examModules } from './exam'
import { isGreen, moduleStatus } from './progress'
import type { AppState } from './state'

export const DEPLOY_MIN_GREEN = 12

/** Local calendar date as YYYY-MM-DD. */
export function localDay(d: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** Whole local days from today until the exam date (0 on exam day), or null if unset. */
export function daysToExam(s: AppState, now: Date = new Date()): number | null {
  const ex = s.settings.examDate
  if (!ex) return null
  const [y, m, d] = ex.split('-').map(Number)
  const exam = new Date(y, m - 1, d)
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((exam.getTime() - today.getTime()) / 86_400_000)
}

export interface DeployGate {
  open: boolean
  reason: 'green' | 'eve' | 'forced' | 'locked'
  green: number
  needed: number
  days: number | null
}

/** Deploy opens at 12 green modules, or from the eve of the exam, or when forced. */
export function deployGate(s: AppState, now: Date = new Date()): DeployGate {
  const green = examModules(s).filter((m) => isGreen(moduleStatus(s, m.id))).length
  const needed = Math.min(DEPLOY_MIN_GREEN, examModules(s).length)
  const days = daysToExam(s, now)
  const base = { green, needed, days }
  if (green >= needed) return { ...base, open: true, reason: 'green' }
  if (days !== null && days <= 1) return { ...base, open: true, reason: 'eve' }
  if (s.forceDeploy) return { ...base, open: true, reason: 'forced' }
  return { ...base, open: false, reason: 'locked' }
}
