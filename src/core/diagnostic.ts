import { questionById, unitPool } from '../content'
import type { Difficulty, Question } from '../content/types'
import { shuffle, type Rng, type Run } from '../quiz/engine'
import { examModules } from './exam'
import { allocate } from './picker'
import type { AppState } from './state'

export const DIAGNOSTIC_SIZE = 30

/** Big enough to reach every module at least once. */
export const diagnosticSize = (s: AppState) => Math.max(DIAGNOSTIC_SIZE, examModules(s).length)

/** 30+ questions spread evenly over every module, medium difficulty first. */
export function buildDiagnostic(
  s: AppState,
  n = diagnosticSize(s),
  rng: Rng = Math.random,
): Question[] {
  const mods = examModules(s)
  const share = allocate(
    mods.map((m) => m.id),
    n,
    s,
  )
  const picked = mods.flatMap((m) => {
    const pool = shuffle(unitPool(m.id), rng).sort(
      (a, b) => Math.abs(a.diff - 2) - Math.abs(b.diff - 2),
    )
    return pool.slice(0, share[m.id])
  })
  return shuffle(picked, rng)
}

/** Sets each module's starting difficulty from diagnostic accuracy: ≥80% → 3, ≥50% → 2, else 1. */
export function applyDiagnostic(s: AppState, run: Run): AppState {
  const per = new Map<string, { n: number; right: number }>()
  for (const it of run.items) {
    if (it.picked === null) continue
    const q = questionById(it.qid)
    if (!q) continue
    const t = per.get(q.module) ?? { n: 0, right: 0 }
    t.n++
    if (it.correct) t.right++
    per.set(q.module, t)
  }
  const ladder = { ...s.ladder }
  for (const [m, t] of per) {
    const acc = t.right / t.n
    const level: Difficulty = acc >= 0.8 ? 3 : acc >= 0.5 ? 2 : 1
    ladder[m] = { level, up: 0, down: 0 }
  }
  return { ...s, ladder, onboarded: true }
}
