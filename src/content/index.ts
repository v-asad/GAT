import { BANK_QUANT } from './bank-quant'
import { QUANT } from './quant'
import type { Module, Question, Section } from './types'

export const MODULES: Module[] = [...QUANT]
export const BANK: Question[] = [...BANK_QUANT]

export const moduleById = (id: string) => MODULES.find((m) => m.id === id)
export const modulesIn = (s: Section) => MODULES.filter((m) => m.section === s)
export const questionsFor = (moduleId: string) => BANK.filter((q) => q.module === moduleId)
