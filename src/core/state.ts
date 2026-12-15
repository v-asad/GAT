import type { Theme } from '../lib/theme'
import type { Bug } from './bugs'
import type { Ladder } from './picker'

/** Bump when the shape changes, and add a step to MIGRATIONS. */
export const SCHEMA_VERSION = 1

export interface Settings {
  theme: Theme
  sound: boolean
  /** Local date, YYYY-MM-DD. */
  examDate: string | null
  gatType: 'A' | 'B' | 'C'
}

export interface LessonProgress {
  /** Index of the card the learner is on, for resume. */
  card: number
  done: boolean
  doneAt?: string
}

export interface QStat {
  /** Times answered. */
  n: number
  right: number
  /** Consecutive correct answers, reset by a miss. */
  streak: number
  /** Last answered, epoch ms. */
  last: number
  lastRight: boolean
}

export interface RunRecord {
  id: string
  kind: string
  module?: string
  at: number
  total: number
  right: number
  ms: number
}

export interface AppState {
  schema: number
  createdAt: string
  settings: Settings
  xp: number
  /** Lesson progress by module id. */
  lessons: Record<string, LessonProgress>
  /** Answer history by question id. */
  history: Record<string, QStat>
  /** Answer tallies by module id. */
  modStats: Record<string, { n: number; right: number }>
  /** Finished runs, newest last. */
  runs: RunRecord[]
  /** Correct answers in a row, across runs. */
  combo: number
  bestCombo: number
  /** Best mock exam score, 0–100. Gates level v1.0. */
  bestMock: number
  /** One-off rewards already paid, by key (e.g. green:percent). */
  paid: Record<string, number>
  /** Bug backlog by question id. */
  bugs: Record<string, Bug>
  /** Study session counter; a new session starts after 30 idle minutes. */
  session: number
  /** Last activity, epoch ms. */
  lastActive: number
  /** Difficulty ladder per module. */
  ladder: Record<string, Ladder>
}

export function defaultState(now: Date = new Date()): AppState {
  return {
    schema: SCHEMA_VERSION,
    createdAt: now.toISOString(),
    settings: { theme: 'system', sound: false, examDate: null, gatType: 'A' },
    xp: 0,
    lessons: {},
    history: {},
    modStats: {},
    runs: [],
    combo: 0,
    bestCombo: 0,
    bestMock: 0,
    paid: {},
    bugs: {},
    session: 1,
    lastActive: 0,
    ladder: {},
  }
}

type Raw = Record<string, unknown>
/** MIGRATIONS[n] upgrades a schema-n object to schema n+1. */
const MIGRATIONS: Record<number, (s: Raw) => Raw> = {
  // 0 → 1: pre-release prototype data had no schema field; keep only xp.
  0: (s) => ({ ...defaultState(), xp: typeof s.xp === 'number' ? s.xp : 0 }),
}

function isObj(v: unknown): v is Raw {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

/**
 * Upgrades any stored object to the current schema and fills missing fields with defaults.
 * Throws on data from a newer app version so it is never silently overwritten.
 */
export function migrate(input: unknown): AppState {
  if (!isObj(input)) throw new Error('State is not an object')
  let s: Raw = input
  let v = typeof s.schema === 'number' ? s.schema : 0
  if (v > SCHEMA_VERSION) throw new Error(`State is from a newer version (schema ${v})`)
  while (v < SCHEMA_VERSION) {
    const step = MIGRATIONS[v]
    if (!step) throw new Error(`No migration from schema ${v}`)
    s = step(s)
    v++
  }
  const d = defaultState()
  return {
    ...d,
    ...s,
    schema: SCHEMA_VERSION,
    settings: { ...d.settings, ...(isObj(s.settings) ? s.settings : {}) },
  } as AppState
}
