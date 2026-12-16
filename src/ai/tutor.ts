import type { Question } from '../content/types'
import { base, client } from './claude'
import type { AiConfig } from './key'

export type TutorMode = 'fastest' | 'explain' | 'hint'

const L = 'ABCD'

/** Builds the tutor prompt. Before answering ("hint") it must not give the answer away. */
export function tutorPrompt(q: Question, mode: TutorMode, order = [0, 1, 2, 3]): string {
  const opts = order.map((oi, i) => `${L[i]}) ${q.options[oi]}`).join('\n')
  const head = `${q.passage ? q.passage + '\n\n' : ''}${q.q}\n${opts}`
  const answer = `${L[order.indexOf(q.answer)]}) ${q.options[q.answer]}`
  switch (mode) {
    case 'hint':
      return `A student preparing for an NTS exam is stuck on this question and has NOT answered yet.\n\n${head}\n\nGive one short hint (2-3 sentences) that points to the method. Do NOT reveal or eliminate options and do NOT state the answer.`
    case 'fastest':
      return `${head}\n\nThe correct answer is ${answer}. Show the FASTEST way to get it under exam time pressure: a shortcut, estimation or elimination trick. Keep it under 120 words, use short steps.`
    case 'explain':
      return `${head}\n\nThe correct answer is ${answer}. The textbook explanation was: "${q.explain}". Explain it a different way, as a friendly rubber duck, for someone who found that explanation confusing. Under 150 words. Plain text, no markdown headings.`
  }
}

/** Streams the tutor's reply, calling onText with each chunk. Returns the full text. */
export async function askTutor(
  cfg: AiConfig,
  q: Question,
  mode: TutorMode,
  order: number[] | undefined,
  onText: (chunk: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  const stream = (await client(cfg)).beta.messages.stream(
    {
      ...base(cfg),
      max_tokens: 4000,
      output_config: { effort: 'low' },
      system:
        'You are Quack, a rubber-duck tutor inside an NTS exam trainer (GAT and NAT). Be concise, warm and exact. Use plain text and simple maths notation.',
      messages: [{ role: 'user', content: tutorPrompt(q, mode, order) }],
    },
    { signal },
  )
  let text = ''
  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      text += event.delta.text
      onText(event.delta.text)
    }
  }
  const final = await stream.finalMessage()
  if (final.stop_reason === 'refusal') throw new Error('The duck declined to answer that one.')
  return text
}
