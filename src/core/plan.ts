import { examModules, examOf } from './exam'
import { daysToExam, localDay } from './gate'
import { errorWeight } from './picker'
import { isGreen, lessonDone, moduleStatus } from './progress'
import type { AppState } from './state'

export type BlockKind = 'lesson' | 'test' | 'integration' | 'squash' | 'canary' | 'full'

export interface Block {
  id: string
  kind: BlockKind
  module?: string
  /** Rough minutes. */
  minutes: number
}

export interface PlanDay {
  date: string
  label: string
  blocks: Block[]
}

export const MORNING_ROUTINE = [
  'Sleep 7+ hours. No new topics tonight.',
  'Breakfast and water. Leave 45 minutes early.',
  'Pack: admit card, original CNIC (or B-form), 2 pencils, eraser, sharpener.',
  'Warm up with 10 quick questions from your bug backlog (no new material).',
  'In the hall: skim, answer the easy ones first, flag and come back. Never leave a blank.',
]

const MAX_DAYS = 7

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)

/** Modules in study order: unread lessons first, then non-green by error rate. */
function queue(s: AppState): string[] {
  const mods = examModules(s)
  const open = mods.filter((m) => !lessonDone(s, m.id))
  const ex = examOf(s)
  const bySection = ex.order.map((sec) => open.filter((m) => m.section === sec))
  const rounds = Math.max(0, ...bySection.map((l) => l.length))
  const unread = (
    ex.rotate
      ? Array.from({ length: rounds }, (_, i) => bySection.flatMap((l) => l[i] ?? [])).flat()
      : open
  ).map((m) => m.id)
  const red = mods
    .filter((m) => lessonDone(s, m.id) && !isGreen(moduleStatus(s, m.id)))
    .sort((a, b) => errorWeight(s, b.id) - errorWeight(s, a.id))
    .map((m) => m.id)
  return [...unread, ...red]
}

/**
 * A day-by-day plan from today to the exam eve. Study days split the module queue; the last two
 * days hold a canary and a full mock. Without an exam date it assumes 3 days.
 */
export function buildPlan(s: AppState, now: Date = new Date()): PlanDay[] {
  const left = daysToExam(s, now)
  const days = Math.max(1, Math.min(MAX_DAYS, left === null ? 3 : left))
  const mods = queue(s)
  // every day but the eve is a study day; the eve is for the full mock
  const study = days >= 2 ? days - 1 : 1
  const perDay = Math.ceil(mods.length / study) || 0
  const out: PlanDay[] = []
  for (let i = 0; i < days; i++) {
    const date = localDay(addDays(now, i))
    const blocks: Block[] = []
    const id = (k: string) => `${date}:${k}`
    if (i < study) {
      for (const m of mods.slice(i * perDay, (i + 1) * perDay)) {
        if (!lessonDone(s, m))
          blocks.push({ id: id(`lesson:${m}`), kind: 'lesson', module: m, minutes: 12 })
        blocks.push({ id: id(`test:${m}`), kind: 'test', module: m, minutes: 12 })
      }
      if (i > 0 || days === 1)
        blocks.push({ id: id('integration'), kind: 'integration', minutes: 15 })
    }
    const fromEnd = days - 1 - i
    if (days >= 2 && fromEnd === 1) blocks.push({ id: id('canary'), kind: 'canary', minutes: 60 })
    if (fromEnd === 0 && days >= 2) blocks.push({ id: id('full'), kind: 'full', minutes: 120 })
    if (days === 1) blocks.push({ id: id('canary'), kind: 'canary', minutes: 60 })
    blocks.push({ id: id('squash'), kind: 'squash', minutes: 15 })
    out.push({
      date,
      label: i === 0 ? 'Today' : fromEnd === 0 && left !== null ? 'Exam eve' : `Day ${i + 1}`,
      blocks,
    })
  }
  return out
}

/** A block counts as done when its work is recorded that day, or when ticked by hand. */
export function blockDone(s: AppState, day: string, b: Block): boolean {
  if (s.planTicks[b.id]) return true
  const sameDay = (t: number) => localDay(new Date(t)) === day
  switch (b.kind) {
    case 'lesson':
      return lessonDone(s, b.module!)
    case 'test':
      return s.runs.some((r) => r.kind === 'unit' && r.module === b.module && sameDay(r.at))
    case 'integration':
      return s.runs.some((r) => r.kind === 'integration' && sameDay(r.at))
    case 'squash':
      return s.runs.some((r) => r.kind === 'squash' && sameDay(r.at))
    case 'canary':
    case 'full':
      return s.mocks.some((m) => m.kind === b.kind && sameDay(m.at))
  }
}
