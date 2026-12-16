import { moduleById } from '../content'
import type { Difficulty, Question } from '../content/types'
import { validateQuestion } from '../content/validate'
import { examOf } from '../core/exam'
import { store } from '../core/store'
import { base, client } from './claude'
import type { AiConfig } from './key'

const DIFF = { 1: 'easy', 2: 'medium', 3: 'hard' } as const

const GEN_SCHEMA = {
  type: 'object',
  properties: {
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          passage: { type: 'string', description: 'Shared setup or data; empty string if none.' },
          q: { type: 'string' },
          options: { type: 'array', items: { type: 'string' } },
          answer: { type: 'integer', description: 'Index of the correct option, 0 to 3.' },
          explain: { type: 'string' },
        },
        required: ['passage', 'q', 'options', 'answer', 'explain'],
        additionalProperties: false,
      },
    },
  },
  required: ['questions'],
  additionalProperties: false,
}

const SOLVE_SCHEMA = {
  type: 'object',
  properties: {
    answers: {
      type: 'array',
      items: { type: 'integer', description: 'Index 0 to 3 of the correct option.' },
    },
  },
  required: ['answers'],
  additionalProperties: false,
}

export interface Draft {
  passage: string
  q: string
  options: string[]
  answer: number
  explain: string
}

/** Pulls the JSON text out of a structured-output response. */
function jsonOf(res: { content: { type: string; text?: string }[]; stop_reason: string | null }) {
  if (res.stop_reason === 'refusal') throw new Error('The model declined this request.')
  const text = res.content.find((b) => b.type === 'text')?.text
  if (!text) throw new Error('Empty response from Claude.')
  return JSON.parse(text)
}

export function generationPrompt(
  moduleId: string,
  diff: Difficulty,
  n: number,
  exam = 'GAT General',
): string {
  const m = moduleById(moduleId)
  const lesson = m ? m.cards.map((c) => `${c.title}: ${c.body}`).join('\n\n') : ''
  return [
    `Write ${n} original multiple-choice questions for Pakistan's NTS ${exam} exam, module "${m?.title ?? moduleId}" (${m?.blurb ?? ''}).`,
    `Difficulty: ${DIFF[diff]}. Match the real exam's style: concise, one clearly correct answer, plausible distractors built from common mistakes.`,
    'Each question has exactly 4 distinct options and the index (0-3) of the correct one. Vary which index is correct.',
    'The explanation shows the fastest correct method in 1-3 sentences.',
    'Use "passage" only when the question needs shared data or a reading text; otherwise an empty string.',
    'Work each answer out carefully before writing it. Never reuse these lesson examples verbatim.',
    `Lesson notes for context:\n${lesson}`,
  ].join('\n')
}

/** Asks Claude for draft questions (structured JSON output). */
export async function draftQuestions(
  cfg: AiConfig,
  moduleId: string,
  diff: Difficulty,
  n: number,
): Promise<Draft[]> {
  const exam = examOf(store.get()).id === 'gat' ? 'GAT General' : 'NAT-IE (pre-engineering)'
  const res = await (
    await client(cfg)
  ).beta.messages.create({
    ...base(cfg),
    max_tokens: 16000,
    output_config: { effort: 'high', format: { type: 'json_schema', schema: GEN_SCHEMA } },
    messages: [{ role: 'user', content: generationPrompt(moduleId, diff, n, exam) }],
  })
  return (jsonOf(res).questions ?? []) as Draft[]
}

/** Second, independent call: solves each question without seeing the intended answer. */
export async function blindSolve(cfg: AiConfig, drafts: Draft[]): Promise<number[]> {
  const listing = drafts
    .map(
      (d, i) =>
        `Question ${i + 1}:\n${d.passage ? d.passage + '\n' : ''}${d.q}\n${d.options
          .map((o, j) => `${j}) ${o}`)
          .join('\n')}`,
    )
    .join('\n\n')
  const res = await (
    await client(cfg)
  ).beta.messages.create({
    ...base(cfg),
    max_tokens: 16000,
    output_config: { effort: 'high', format: { type: 'json_schema', schema: SOLVE_SCHEMA } },
    messages: [
      {
        role: 'user',
        content: `Solve each multiple-choice question independently and carefully. Return, in order, the index (0-3) of the correct option for each of the ${drafts.length} questions.\n\n${listing}`,
      },
    ],
  })
  return (jsonOf(res).answers ?? []) as number[]
}

export interface GenResult {
  kept: Question[]
  dropped: { draft: Draft; reason: string }[]
}

/**
 * Keeps drafts that pass content validation and whose blind re-solve matches the intended
 * answer. Pure, so the filtering rules are unit tested without the network.
 */
export function reconcile(
  moduleId: string,
  diff: Difficulty,
  drafts: Draft[],
  solved: number[],
  stamp: string,
): GenResult {
  const kept: Question[] = []
  const dropped: GenResult['dropped'] = []
  drafts.forEach((d, i) => {
    const q: Question = {
      id: `ai-${moduleId}-${stamp}-${i}`,
      module: moduleId,
      diff,
      q: d.q?.trim(),
      options: (d.options ?? []).map((o) => String(o).trim()) as Question['options'],
      answer: d.answer as Question['answer'],
      explain: d.explain?.trim(),
      source: 'ai',
      ...(d.passage?.trim() ? { passage: d.passage.trim() } : {}),
    }
    const errs = validateQuestion(q)
    if (errs.length) return dropped.push({ draft: d, reason: errs[0].replace(/^[^:]+: /, '') })
    if (solved[i] !== d.answer)
      return dropped.push({ draft: d, reason: 'blind re-check got a different answer' })
    kept.push(q)
  })
  return { kept, dropped }
}

export async function generate(
  cfg: AiConfig,
  moduleId: string,
  diff: Difficulty,
  n: number,
): Promise<GenResult> {
  const drafts = await draftQuestions(cfg, moduleId, diff, n)
  if (!drafts.length) return { kept: [], dropped: [] }
  const solved = await blindSolve(cfg, drafts)
  return reconcile(moduleId, diff, drafts, solved, Date.now().toString(36))
}
