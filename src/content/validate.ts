import type { Module, Question } from './types'

const KINDS = ['concept', 'example', 'shortcut', 'trap'] as const

/** Returns a list of problems. An empty list means the content is valid. */
export function validateQuestion(q: Question, where = q.id): string[] {
  const errs: string[] = []
  if (!q.id) errs.push(`${where}: missing id`)
  if (!q.q?.trim()) errs.push(`${where}: empty question text`)
  if (!Array.isArray(q.options) || q.options.length !== 4)
    errs.push(`${where}: needs exactly 4 options`)
  else {
    if (q.options.some((o) => !String(o).trim())) errs.push(`${where}: empty option`)
    if (new Set(q.options.map((o) => String(o).trim().toLowerCase())).size !== 4)
      errs.push(`${where}: duplicate options`)
  }
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3)
    errs.push(`${where}: answer must be an index from 0 to 3`)
  if (![1, 2, 3].includes(q.diff)) errs.push(`${where}: diff must be 1, 2 or 3`)
  if (!q.explain?.trim()) errs.push(`${where}: missing explanation`)
  return errs
}

export function validateContent(modules: Module[], bank: Question[]): string[] {
  const errs: string[] = []
  const moduleIds = new Set<string>()
  const qIds = new Set<string>()
  const addQ = (q: Question, where: string) => {
    if (qIds.has(q.id)) errs.push(`${where}: duplicate question id ${q.id}`)
    qIds.add(q.id)
    if (!moduleIds.has(q.module)) errs.push(`${where}: unknown module ${q.module}`)
    errs.push(...validateQuestion(q, where))
  }
  for (const m of modules) {
    if (moduleIds.has(m.id)) errs.push(`module ${m.id}: duplicate id`)
    moduleIds.add(m.id)
  }
  for (const m of modules) {
    for (const k of KINDS)
      if (!m.cards.some((c) => c.kind === k)) errs.push(`module ${m.id}: no ${k} card`)
    if (m.checks.length < 2 || m.checks.length > 3)
      errs.push(`module ${m.id}: needs 2 to 3 quick checks`)
    m.checks.forEach((q) => {
      if (q.module !== m.id) errs.push(`check ${q.id}: belongs to ${q.module}, not ${m.id}`)
      addQ(q, `check ${q.id}`)
    })
  }
  bank.forEach((q) => addQ(q, `question ${q.id}`))
  return errs
}
