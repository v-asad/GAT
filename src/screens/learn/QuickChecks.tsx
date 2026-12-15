import { useState } from 'react'
import type { Module } from '../../content/types'
import { QuestionView } from '../../quiz/QuestionView'
import { Button, Card, Chip } from '../../ui'
import { AskDuck } from '../../ai/AskDuck'

/** 2–3 questions at the end of a lesson with instant feedback. Calls onDone(correctCount). */
export function QuickChecks({
  module: m,
  onDone,
}: {
  module: Module
  onDone: (n: number) => void
}) {
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [right, setRight] = useState(0)
  const q = m.checks[i]
  const last = i === m.checks.length - 1
  return (
    <Card tone="lg" className="lcard checks">
      <Chip tone="review">
        quick check {i + 1} / {m.checks.length}
      </Chip>
      <QuestionView
        key={q.id}
        question={q}
        picked={picked}
        onPick={(p) => {
          if (picked !== null) return
          setPicked(p)
          if (p === q.answer) setRight((r) => r + 1)
        }}
      />
      <AskDuck key={`ask-${q.id}`} question={q} answered={picked !== null} />
      {picked !== null &&
        (last ? (
          <Button variant="pass" onClick={() => onDone(right)}>
            Complete lesson
          </Button>
        ) : (
          <Button
            onClick={() => {
              setI(i + 1)
              setPicked(null)
            }}
          >
            Next check →
          </Button>
        ))}
    </Card>
  )
}
