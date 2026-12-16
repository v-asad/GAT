import { unitPool } from '../content'
import type { Question } from '../content/types'
import { shuffle, type Rng } from '../quiz/engine'
import { examModules } from './exam'
import { allocate, pickQuestions } from './picker'
import { isGreen, moduleStatus } from './progress'
import type { AppState } from './state'

export const INTEGRATION_MIN_GREEN = 2
export const INTEGRATION_SIZE = 15

export const greenModules = (s: AppState) =>
  examModules(s)
    .filter((m) => isGreen(moduleStatus(s, m.id)))
    .map((m) => m.id)

export const integrationUnlocked = (s: AppState) => greenModules(s).length >= INTEGRATION_MIN_GREEN

/** A mixed run with an even share from every green module, interleaved. */
export function buildIntegration(
  s: AppState,
  n = INTEGRATION_SIZE,
  now = Date.now(),
  rng: Rng = Math.random,
): Question[] {
  const mods = greenModules(s)
  const share = allocate(mods, n, s)
  const picked = mods.flatMap((m) => pickQuestions(unitPool(m), share[m], s, now, rng))
  return shuffle(picked, rng)
}
