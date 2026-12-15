import type { MockResult } from './mock'
import { questionById } from '../content'

export interface Postmortem {
  slowest: MockResult['items']
  flagged: { total: number; right: number }
  avgMs: number
  /** Modules ordered by misses, most first. */
  weak: { module: string; misses: number; total: number }[]
}

export function postmortem(r: MockResult): Postmortem {
  const answered = r.items.filter((x) => x.ms > 0)
  const flaggedItems = r.items.filter((x) => x.flagged)
  const byMod = new Map<string, { misses: number; total: number }>()
  for (const it of r.items) {
    const m = questionById(it.qid)?.module ?? 'unknown'
    const cur = byMod.get(m) ?? { misses: 0, total: 0 }
    cur.total++
    if (!it.correct) cur.misses++
    byMod.set(m, cur)
  }
  return {
    slowest: [...r.items].sort((a, b) => b.ms - a.ms).slice(0, 10),
    flagged: { total: flaggedItems.length, right: flaggedItems.filter((x) => x.correct).length },
    avgMs: answered.length ? answered.reduce((t, x) => t + x.ms, 0) / answered.length : 0,
    weak: [...byMod.entries()]
      .map(([module, v]) => ({ module, ...v }))
      .filter((x) => x.misses > 0)
      .sort((a, b) => b.misses / b.total - a.misses / a.total || b.misses - a.misses),
  }
}
