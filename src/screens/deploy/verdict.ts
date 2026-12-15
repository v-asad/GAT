import { RELEASE_GATE_SCORE } from '../../core/levels'
import type { DuckMood } from '../../pixel/duck-data'
import type { ProctorMood } from '../../pixel/proctor-data'

export function verdict(score: number): { title: string; duck: DuckMood; boss: ProctorMood } {
  if (score >= RELEASE_GATE_SCORE)
    return { title: 'The Proctor is defeated. Shipped to prod!', duck: 'cool', boss: 'defeated' }
  if (score >= 70) return { title: 'Heavy damage. One more deploy.', duck: 'happy', boss: 'hurt' }
  if (score >= 50) return { title: 'The Proctor is still standing.', duck: 'sweat', boss: 'hurt' }
  return { title: 'Rollback. The Proctor wins this round.', duck: 'dead', boss: 'smug' }
}
