/** XP needed for each version, v0.1 to v1.0. */
export const LEVELS = [
  { v: '0.1', xp: 0, title: 'Intern' },
  { v: '0.2', xp: 300, title: 'Junior I' },
  { v: '0.3', xp: 900, title: 'Junior II' },
  { v: '0.4', xp: 1800, title: 'Mid I' },
  { v: '0.5', xp: 3000, title: 'Mid II' },
  { v: '0.6', xp: 4500, title: 'Senior I' },
  { v: '0.7', xp: 6500, title: 'Senior II' },
  { v: '0.8', xp: 9000, title: 'Staff' },
  { v: '0.9', xp: 12500, title: 'Principal' },
  { v: '1.0', xp: 16000, title: 'Exam-ready' },
] as const

/** v1.0 is a release gate: it also needs a mock exam score of at least this. */
export const RELEASE_GATE_SCORE = 85

export interface Level {
  index: number
  version: string
  title: string
  xp: number
  /** XP where this level starts and the next begins (next = base when maxed). */
  base: number
  next: number
  /** True when XP is enough for v1.0 but the mock gate is not passed. */
  gated: boolean
}

export function levelFor(xp: number, bestMock = 0): Level {
  let i = 0
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].xp) i++
  const last = LEVELS.length - 1
  const gated = i === last && bestMock < RELEASE_GATE_SCORE
  if (gated) i = last - 1
  const cur = LEVELS[i]
  const nxt = LEVELS[Math.min(i + 1, last)]
  return {
    index: i,
    version: cur.v,
    title: cur.title,
    xp,
    base: cur.xp,
    next: i === last ? cur.xp : nxt.xp,
    gated,
  }
}
