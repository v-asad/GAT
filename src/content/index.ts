import { ANALYTICAL, BANK_ANALYTICAL } from './analytical'
import { BANK_QUANT } from './bank-quant'
import { BANK_CHEMISTRY, CHEMISTRY } from './nat-chemistry'
import { BANK_MATHS, MATHS } from './nat-maths'
import { BANK_PHYSICS, PHYSICS } from './nat-physics'
import { QUANT } from './quant'
import { BANK_VERBAL, VERBAL } from './verbal'
import type { Module, Question, Section } from './types'

export const MODULES: Module[] = [
  ...QUANT,
  ...ANALYTICAL,
  ...VERBAL,
  ...PHYSICS,
  ...CHEMISTRY,
  ...MATHS,
]
export const BANK: Question[] = [
  ...BANK_QUANT,
  ...BANK_ANALYTICAL,
  ...BANK_VERBAL,
  ...BANK_PHYSICS,
  ...BANK_CHEMISTRY,
  ...BANK_MATHS,
]

export const moduleById = (id: string) => MODULES.find((m) => m.id === id)
export const modulesIn = (s: Section) => MODULES.filter((m) => m.section === s)
export const questionsFor = (moduleId: string) => BANK.filter((q) => q.module === moduleId)

const ALL = new Map<string, Question>()
for (const q of [...BANK, ...MODULES.flatMap((m) => m.checks)]) ALL.set(q.id, q)

/** AI-generated questions (kept in app state) and reported ids, synced in by the app. */
let aiQuestions: Question[] = []
let hidden: Record<string, number> = {}
export function syncLocalContent(ai: Question[], reported: Record<string, number>) {
  for (const q of aiQuestions) ALL.delete(q.id)
  aiQuestions = ai
  for (const q of ai) ALL.set(q.id, q)
  hidden = reported
}

/**
 * Every usable question for a module: the bank, the lesson's quick checks and any AI questions
 * that passed the blind re-check, minus reported ones.
 */
export const unitPool = (moduleId: string): Question[] =>
  [
    ...questionsFor(moduleId),
    ...(moduleById(moduleId)?.checks ?? []),
    ...aiQuestions.filter((q) => q.module === moduleId),
  ].filter((q) => !hidden[q.id])

export const questionById = (id: string): Question | undefined => ALL.get(id)
