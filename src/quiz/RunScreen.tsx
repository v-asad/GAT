import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { questionById } from '../content'
import type { Question } from '../content/types'
import { Button, Chip, Modal, ProgressBar } from '../ui'
import { advance, answerCurrent, isOver, skipCurrent, type Run } from './engine'
import { QuestionView } from './QuestionView'
import { useScrollTop } from '../lib/useScrollTop'
import { AskDuck } from '../ai/AskDuck'

const DIFF = { 1: 'easy', 2: 'medium', 3: 'hard' } as const

interface Props {
  title: string
  initial: Run
  /** Called once per answer, after it is recorded in the run. */
  onAnswer?: (q: Question, correct: boolean, ms: number, hinted: boolean) => void
  onFinish: (run: Run) => void
  onQuit: (run: Run) => void
  /** Extra header content, e.g. the combo meter. */
  aside?: ReactNode
  /** Extra content under the explanation, e.g. XP earned. */
  below?: ReactNode
  /** Reports the current question as broken. Unanswered reported questions are skipped. */
  onReport?: (q: Question) => void
}

/** Plays a run one question at a time with instant feedback. Keys: A–D or 1–4, Enter for next. */
export function RunScreen({
  title,
  initial,
  onAnswer,
  onFinish,
  onQuit,
  aside,
  below,
  onReport,
}: Props) {
  const [run, setRun] = useState(initial)
  useScrollTop(run.i)
  const [quitting, setQuitting] = useState(false)
  /** Hint used per question id: the hidden wrong option, or -1 for an "ask the duck" hint. */
  const [hints, setHints] = useState<Record<string, number>>({})
  const item = run.items[run.i]
  const q = item ? questionById(item.qid) : undefined
  const answered = item?.picked != null

  const next = useCallback(() => {
    const r = advance(run)
    setRun(r)
    if (isOver(r)) onFinish(r)
  }, [run, onFinish])

  useEffect(() => {
    if (!answered || quitting) return
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        next()
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [answered, next, quitting])

  // on small screens the explanation can land below the fold
  useEffect(() => {
    if (answered) document.querySelector('.qv__explain')?.scrollIntoView?.({ block: 'nearest' })
  }, [answered, run.i])

  const pick = useCallback(
    (p: number) => {
      if (!q || answered) return
      const r = answerCurrent(run, q, p)
      setRun(r)
      const it = r.items[r.i]
      onAnswer?.(q, !!it.correct, it.ms ?? 0, q.id in hints)
    },
    [q, answered, run, onAnswer, hints],
  )

  const skip = () => {
    if (!q || answered) return
    const r = skipCurrent(run)
    setRun(r)
    onAnswer?.(q, false, r.items[r.i].ms ?? 0, q.id in hints)
  }
  const hint = () => {
    if (!q || answered || (hints[q.id] ?? -1) >= 0) return
    const wrong = item.order.filter((o) => o !== q.answer)
    setHints({ ...hints, [q.id]: wrong[wrong.length - 1] })
  }

  const report = () => {
    if (!q || !onReport) return
    onReport(q)
    if (!answered) next()
  }

  if (!item || !q) return null
  const done = run.items.filter((x) => x.picked !== null).length
  return (
    <div className="run">
      <header className="run__head">
        <div className="run__title">
          <h1>{title}</h1>
          <Chip>{DIFF[q.diff]}</Chip>
          {aside}
        </div>
        <ProgressBar
          value={done}
          max={run.items.length}
          label="Run progress"
          text={`${run.i + 1} / ${run.items.length}`}
          color="var(--review)"
        />
      </header>
      <QuestionView
        key={item.qid}
        question={q}
        order={item.order}
        picked={item.picked === -1 ? null : item.picked}
        onPick={pick}
        keys={!quitting}
        hidden={(hints[q.id] ?? -1) >= 0 ? [hints[q.id]] : []}
      />
      <AskDuck
        key={`ask-${item.qid}`}
        question={q}
        order={item.order}
        answered={answered}
        onHint={() => setHints((h) => (q.id in h ? h : { ...h, [q.id]: -1 }))}
      />
      {answered && below}
      <footer className="run__foot">
        <span className="run__tools">
          <Button variant="secondary" size="sm" onClick={() => setQuitting(true)}>
            Quit <span className="desk-only">run</span>
          </Button>
          {onReport && (
            <Button
              variant="secondary"
              size="sm"
              title="Wrong answer, typo or unclear? Hide it and get back any XP it cost you."
              onClick={report}
            >
              ⚑ Report
            </Button>
          )}
        </span>
        {!answered && (
          <span className="run__tools">
            <Button
              variant="secondary"
              size="sm"
              onClick={hint}
              disabled={(hints[q.id] ?? -1) >= 0}
              title="Removes one wrong option. Halves the XP for this question."
            >
              Hint <span className="hint-cost">(½ XP)</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={skip}>
              Skip
            </Button>
          </span>
        )}
        {answered && (
          <Button onClick={next} autoFocus>
            {run.i + 1 === run.items.length ? 'See results' : 'Next'} <kbd>⏎</kbd>
          </Button>
        )}
      </footer>
      <Modal open={quitting} title="Quit this run?" onClose={() => setQuitting(false)}>
        <p>Answers so far still count toward your stats. The run itself will not be scored.</p>
        <div className="row">
          <Button variant="secondary" onClick={() => setQuitting(false)}>
            Keep going
          </Button>
          <Button variant="danger" onClick={() => onQuit(run)}>
            Quit
          </Button>
        </div>
      </Modal>
    </div>
  )
}
