import { moduleById } from '../content'
import { seeded, shuffle } from '../quiz/engine'
import { examModules } from './exam'
import { localDay } from './gate'
import { errorWeight } from './picker'
import { lessonDone } from './progress'
import type { AppState } from './state'
import { xpFor } from './xp'

export type QuestKind =
  'module' | 'lesson' | 'correct' | 'combo' | 'squash' | 'speed' | 'green' | 'mock'

export interface Quest {
  id: string
  kind: QuestKind
  module?: string
  target: number
  progress: number
  done: boolean
}

export interface QuestBoard {
  day: string
  list: Quest[]
}

export type QuestEvent =
  | { type: 'answer'; module: string; correct: boolean; ms: number; combo: number }
  | { type: 'squash' }
  | { type: 'lesson'; module: string }
  | { type: 'green' }
  | { type: 'mock' }

export function questTitle(q: Quest): string {
  const m = q.module ? (moduleById(q.module)?.title ?? q.module) : ''
  switch (q.kind) {
    case 'module':
      return `Answer ${q.target} ${m} questions`
    case 'lesson':
      return `Read the ${m} docs`
    case 'correct':
      return `Get ${q.target} answers right`
    case 'combo':
      return `Hit a ${q.target}-answer combo`
    case 'squash':
      return `Squash ${q.target} bugs`
    case 'speed':
      return `Answer ${q.target} correctly in under 30s each`
    case 'green':
      return 'Turn a module green'
    case 'mock':
      return 'Finish a canary or full mock'
  }
}

/** Weakest started module by error rate, else the next unread lesson. */
function weakQuest(s: AppState): Quest {
  const mods = examModules(s)
  const started = mods.filter((m) => lessonDone(s, m.id))
  if (started.length) {
    const weakest = [...started].sort((a, b) => errorWeight(s, b.id) - errorWeight(s, a.id))[0]
    return {
      id: 'q-module',
      kind: 'module',
      module: weakest.id,
      target: 10,
      progress: 0,
      done: false,
    }
  }
  const next = mods.find((m) => !lessonDone(s, m.id)) ?? mods[0]
  return { id: 'q-lesson', kind: 'lesson', module: next.id, target: 1, progress: 0, done: false }
}

const POOL: Omit<Quest, 'id' | 'progress' | 'done'>[] = [
  { kind: 'correct', target: 15 },
  { kind: 'combo', target: 6 },
  { kind: 'squash', target: 3 },
  { kind: 'speed', target: 5 },
  { kind: 'green', target: 1 },
  { kind: 'mock', target: 1 },
]

/** Three quests a day: one aimed at your weakest area, two drawn from the pool. */
export function makeQuests(s: AppState, now: Date = new Date()): QuestBoard {
  const day = localDay(now)
  const rng = seeded(Number(day.replace(/-/g, '')))
  const hasBugs = Object.values(s.bugs).some((b) => b.squashedAt === undefined)
  const pool = POOL.filter((p) => p.kind !== 'squash' || hasBugs)
  const picks = shuffle(pool, rng).slice(0, 2)
  return {
    day,
    list: [
      weakQuest(s),
      ...picks.map((p, i) => ({ ...p, id: `q-${p.kind}-${i}`, progress: 0, done: false })),
    ],
  }
}

/** Replaces the board after local midnight. */
export function ensureQuests(s: AppState, now: Date = new Date()): AppState {
  if (s.quests?.day === localDay(now)) return s
  return { ...s, quests: makeQuests(s, now) }
}

function step(q: Quest, e: QuestEvent): number {
  switch (q.kind) {
    case 'module':
      return e.type === 'answer' && e.module === q.module ? q.progress + 1 : q.progress
    case 'lesson':
      return e.type === 'lesson' && e.module === q.module ? 1 : q.progress
    case 'correct':
      return e.type === 'answer' && e.correct ? q.progress + 1 : q.progress
    case 'combo':
      return e.type === 'answer' ? Math.max(q.progress, e.combo) : q.progress
    case 'squash':
      return e.type === 'squash' ? q.progress + 1 : q.progress
    case 'speed':
      return e.type === 'answer' && e.correct && e.ms < 30_000 ? q.progress + 1 : q.progress
    case 'green':
      return e.type === 'green' ? 1 : q.progress
    case 'mock':
      return e.type === 'mock' ? 1 : q.progress
  }
}

/** Advances today's quests. Each completed quest pays 75 XP once. */
export function questEvent(s: AppState, e: QuestEvent, now: Date = new Date()): AppState {
  const cur = ensureQuests(s, now)
  let xp = 0
  const list = cur.quests!.list.map((q) => {
    if (q.done) return q
    const progress = Math.min(q.target, step(q, e))
    const done = progress >= q.target
    if (done) xp += xpFor({ type: 'quest' })
    return { ...q, progress, done }
  })
  return { ...cur, xp: cur.xp + xp, quests: { ...cur.quests!, list } }
}
