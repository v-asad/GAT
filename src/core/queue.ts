import { href } from '../app/router'
import { moduleById } from '../content'
import { examOf, type ExamProfile } from './exam'
import { dueBugs } from './leitner'
import { blockDone, buildPlan, type Block } from './plan'
import type { AppState } from './state'

export interface QueueItem {
  key: string
  title: string
  detail: string
  to: string
}

function blockItem(b: Block, ex: ExamProfile): QueueItem {
  const t = b.module ? (moduleById(b.module)?.title ?? b.module) : ''
  switch (b.kind) {
    case 'lesson':
      return {
        key: b.id,
        title: `Read the docs: ${t}`,
        detail: '~12 min lesson + quick checks',
        to: href('learn', b.module!),
      }
    case 'test':
      return {
        key: b.id,
        title: `Unit tests: ${t}`,
        detail: '10 questions',
        to: href('test', b.module!),
      }
    case 'integration':
      return {
        key: b.id,
        title: 'Integration tests',
        detail: '15 mixed questions',
        to: href('test', 'integration'),
      }
    case 'squash':
      return {
        key: b.id,
        title: 'Squash run',
        detail: 'Clear due bugs',
        to: href('bugs', 'squash'),
      }
    case 'canary':
      return {
        key: b.id,
        title: 'Canary mock',
        detail: `${ex.mocks.canary.n} questions · ${ex.mocks.canary.minutes} min`,
        to: href('deploy'),
      }
    case 'full':
      return {
        key: b.id,
        title: 'Full mock',
        detail: `${ex.mocks.full.n} questions · ${ex.mocks.full.minutes} min`,
        to: href('deploy'),
      }
  }
}

/** Today's queue: due bugs first, then the unfinished blocks from today's plan. */
export function todayQueue(s: AppState, now = new Date()): QueueItem[] {
  const out: QueueItem[] = []
  const due = dueBugs(s, now.getTime()).length
  if (due)
    out.push({
      key: 'bugs',
      title: `Squash ${due} due bug${due === 1 ? '' : 's'}`,
      detail: 'Spaced review',
      to: href('bugs', 'squash'),
    })
  const today = buildPlan(s, now)[0]
  for (const b of today.blocks) {
    if (blockDone(s, today.date, b)) continue
    if (due && b.kind === 'squash') continue
    out.push(blockItem(b, examOf(s)))
  }
  return out
}

/** Countdown to the start of exam day in local time. */
export function countdown(s: AppState, now = new Date()): { days: number; hours: number } | null {
  if (!s.settings.examDate) return null
  const [y, m, d] = s.settings.examDate.split('-').map(Number)
  const ms = new Date(y, m - 1, d).getTime() - now.getTime()
  if (ms <= 0) return { days: 0, hours: 0 }
  return { days: Math.floor(ms / 86_400_000), hours: Math.floor((ms % 86_400_000) / 3_600_000) }
}
