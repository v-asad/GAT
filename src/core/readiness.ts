import { MODULES } from '../content'
import type { Section } from '../content/types'
import type { AppState } from './state'

/** Beta prior: as if each section started with 2 right out of 4 (50%). */
const PRIOR_RIGHT = 2
const PRIOR_N = 4
const Z90 = 1.645

export interface Readiness {
  /** Projected score, 0–100. */
  score: number
  low: number
  high: number
  /** Answers the projection is based on. */
  answers: number
  sections: Record<Section, { p: number; n: number; weight: number }>
}

/**
 * Projects an exam score from section weights and smoothed accuracy. Each section's accuracy is
 * (right + 2) / (answers + 4); the 90% range comes from the binomial standard error, so it
 * narrows as answers accumulate.
 */
export function readiness(s: AppState): Readiness {
  const w = s.settings.sections
  const total = w.verbal + w.quant + w.analytical || 1
  const sections = {} as Readiness['sections']
  let mean = 0
  let variance = 0
  let answers = 0
  for (const sec of ['verbal', 'quant', 'analytical'] as Section[]) {
    let n = 0
    let right = 0
    for (const m of MODULES.filter((x) => x.section === sec)) {
      n += s.modStats[m.id]?.n ?? 0
      right += s.modStats[m.id]?.right ?? 0
    }
    const p = (right + PRIOR_RIGHT) / (n + PRIOR_N)
    const weight = w[sec] / total
    sections[sec] = { p, n, weight }
    mean += weight * p
    variance += weight * weight * ((p * (1 - p)) / (n + PRIOR_N))
    answers += n
  }
  const sd = Math.sqrt(variance)
  const clamp = (x: number) => Math.max(0, Math.min(100, Math.round(x * 100)))
  return {
    score: clamp(mean),
    low: clamp(mean - Z90 * sd),
    high: clamp(mean + Z90 * sd),
    answers,
    sections,
  }
}
