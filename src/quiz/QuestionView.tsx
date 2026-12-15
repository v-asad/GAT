import { useEffect } from 'react'
import type { Question } from '../content/types'
import './quiz.css'

const LETTERS = ['A', 'B', 'C', 'D'] as const

interface Props {
  question: Question
  /** Option order to display, as indexes into question.options. Defaults to 0..3. */
  order?: number[]
  /** Index (into question.options) the learner picked, or null while unanswered. */
  picked: number | null
  onPick: (optionIndex: number) => void
  /** Show right/wrong and the explanation once picked. False in exam mode. */
  reveal?: boolean
  /** Bind A–D and 1–4 keys. */
  keys?: boolean
  /** Option indexes removed by a hint. */
  hidden?: number[]
}

export function QuestionView({
  question: q,
  order = [0, 1, 2, 3],
  picked,
  onPick,
  reveal = true,
  keys = true,
  hidden = [],
}: Props) {
  const locked = reveal && picked !== null
  useEffect(() => {
    if (!keys || locked) return
    const on = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return
      const k = e.key.toUpperCase()
      let i = LETTERS.indexOf(k as (typeof LETTERS)[number])
      if (i < 0 && /^[1-4]$/.test(k)) i = Number(k) - 1
      if (i >= 0 && !hidden.includes(order[i])) {
        e.preventDefault()
        onPick(order[i])
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [keys, locked, onPick, order, hidden])

  const correct = picked === q.answer
  return (
    <div className="qv">
      {q.passage && <div className="qv__passage">{q.passage}</div>}
      <p className="qv__q">{q.q}</p>
      <div className="qv__opts" role="group" aria-label="Options">
        {order.map((oi, pos) => {
          const state = !reveal
            ? picked === oi
              ? 'picked'
              : undefined
            : picked === null
              ? undefined
              : oi === q.answer
                ? 'right'
                : oi === picked
                  ? 'wrong'
                  : 'dim'
          return (
            <button
              key={oi}
              type="button"
              className="opt"
              data-state={state}
              aria-pressed={picked === oi}
              disabled={locked || (hidden.includes(oi) && picked === null)}
              data-hidden={hidden.includes(oi) || undefined}
              onClick={() => onPick(oi)}
            >
              <span className="opt__key">{LETTERS[pos]}</span>
              <span>{q.options[oi]}</span>
            </button>
          )
        })}
      </div>
      {reveal && picked !== null && (
        <div className="qv__explain" data-correct={correct} role="status">
          <strong>
            {correct ? 'Correct.' : `Not quite. The answer is ${answerLetter(q, order)}.`}
          </strong>{' '}
          {q.explain}
        </div>
      )}
    </div>
  )
}

function answerLetter(q: Question, order: number[]) {
  const pos = order.indexOf(q.answer)
  return `${LETTERS[pos]}: ${q.options[q.answer]}`
}
