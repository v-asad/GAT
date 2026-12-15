import type { Difficulty, Question } from './types'

type Opts = [string, string, string, string]

/** Compact question builder: mk(module)(id, diff, question, options, answerIndex, explanation). */
export const mk =
  (module: string) =>
  (
    id: string,
    diff: Difficulty,
    q: string,
    options: Opts,
    answer: 0 | 1 | 2 | 3,
    explain: string,
    passage?: string,
  ): Question => ({
    id: `${module}-${id}`,
    module,
    diff,
    q,
    options,
    answer,
    explain,
    source: 'bank',
    ...(passage ? { passage } : {}),
  })
