import { ANALYTICAL, BANK_ANALYTICAL } from './analytical'
import { BANK_QUANT } from './bank-quant'
import { QUANT } from './quant'
import { BANK_VERBAL, VERBAL } from './verbal'
import type { Module, Question, Section } from './types'

export const MODULES: Module[] = [...QUANT, ...ANALYTICAL, ...VERBAL]
export const BANK: Question[] = [...BANK_QUANT, ...BANK_ANALYTICAL, ...BANK_VERBAL]

export const moduleById = (id: string) => MODULES.find((m) => m.id === id)
export const modulesIn = (s: Section) => MODULES.filter((m) => m.section === s)
export const questionsFor = (moduleId: string) => BANK.filter((q) => q.module === moduleId)

const ALL = new Map<string, Question>()
for (const q of [...BANK, ...MODULES.flatMap((m) => m.checks)]) ALL.set(q.id, q)

/** Every hand-written question for a module: the bank plus the lesson's quick checks. */
export const unitPool = (moduleId: string): Question[] => [
  ...questionsFor(moduleId),
  ...(moduleById(moduleId)?.checks ?? []),
]

export const questionById = (id: string): Question | undefined => ALL.get(id)
