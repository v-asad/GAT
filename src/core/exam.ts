import { MODULES } from '../content'
import type { Module, Section } from '../content/types'
import type { MockKind } from './mock'
import type { AppState, Settings } from './state'

export type ExamId = 'gat' | 'nat-ie'

export interface ExamProfile {
  id: ExamId
  /** Short name for headings. */
  short: string
  name: string
  /** Sections in the order they appear in the paper. */
  order: Section[]
  /** Default questions per section in a full paper. */
  weights: Partial<Record<Section, number>>
  /** Questions in a full paper; section weights add up to this. */
  total: number
  /** Plan unread lessons by rotating through sections, so every section gets early study time. */
  rotate?: boolean
  mocks: Record<MockKind, { n: number; minutes: number; label: string }>
}

export const EXAMS: Record<ExamId, ExamProfile> = {
  gat: {
    id: 'gat',
    short: 'GAT',
    name: 'GAT General (for MS, MPhil and PhD admission)',
    order: ['verbal', 'quant', 'analytical'],
    weights: { verbal: 40, quant: 40, analytical: 20 },
    total: 100,
    mocks: {
      full: { n: 100, minutes: 120, label: 'Full deploy · 100 questions · 120 min' },
      canary: { n: 50, minutes: 60, label: 'Canary · 50 questions · 60 min' },
    },
  },
  'nat-ie': {
    id: 'nat-ie',
    short: 'NAT',
    name: 'NAT-IE (pre-engineering, for bachelor’s admission)',
    order: ['verbal', 'analytical', 'quant', 'physics', 'chemistry', 'maths'],
    weights: { verbal: 20, analytical: 20, quant: 20, physics: 10, chemistry: 10, maths: 10 },
    total: 90,
    rotate: true,
    mocks: {
      full: { n: 90, minutes: 120, label: 'Full deploy · 90 questions · 120 min' },
      canary: { n: 45, minutes: 60, label: 'Canary · 45 questions · 60 min' },
    },
  },
}

/** The chosen exam. Unknown ids (from a hand-edited backup) fall back to GAT. */
export const examOf = (s: AppState): ExamProfile => EXAMS[s.settings.exam] ?? EXAMS.gat

const byExam = new Map<ExamId, Module[]>()
/** Every module in the chosen exam. The array is cached, so it is safe as a selector result. */
export function examModules(s: AppState): Module[] {
  const ex = examOf(s)
  let mods = byExam.get(ex.id)
  if (!mods) {
    mods = MODULES.filter((m) => ex.order.includes(m.section))
    byExam.set(ex.id, mods)
  }
  return mods
}

/** Section weights for an exam: the learner's own if saved, else the paper's defaults. */
export const weightsFor = (st: Settings, id: ExamId): Partial<Record<Section, number>> =>
  id === 'gat' ? st.sections : (st.examSections?.[id] ?? EXAMS[id].weights)

export const weightsOf = (s: AppState) => weightsFor(s.settings, examOf(s).id)
