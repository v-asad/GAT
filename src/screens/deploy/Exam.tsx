import { sectionTitle } from '../../content/types'
import { useEffect, useState } from 'react'
import { questionById } from '../../content'
import { finishMock } from '../../core/finishMock'
import { goTo, pick, timeLeft, toggleFlag, type ActiveMock } from '../../core/mock'
import { store } from '../../core/store'
import { fmtClock } from '../../lib/clock'
import { useScrollTop } from '../../lib/useScrollTop'
import { useNow } from '../../lib/useNow'
import { QuestionView } from '../../quiz/QuestionView'
import { Button, Chip, Modal } from '../../ui'
import { duckBus } from '../../fx/bus'
import './deploy.css'

/** The exam: timer, palette, flagging, jumping and a submit guard. No feedback until submit. */
export function Exam({
  mock,
  onSubmitted,
}: {
  mock: ActiveMock
  onSubmitted: (id: string) => void
}) {
  const now = useNow(1000)
  useScrollTop(mock.i)
  const [confirm, setConfirm] = useState(false)
  const left = timeLeft(mock, now)
  const item = mock.items[mock.i]
  const q = questionById(item.qid) ?? store.get().aiBank.find((x) => x.id === item.qid)

  const update = (f: (m: ActiveMock) => ActiveMock) =>
    store.set((s) => (s.mock ? { ...s, mock: f(s.mock) } : s))
  const submit = (auto = false) => {
    const { state, result } = finishMock(store.get(), Date.now(), auto)
    store.replace(state)
    if (result) onSubmitted(result.id)
  }

  useEffect(() => {
    if (left <= 0) submit(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left <= 0])

  const low = left > 0 && left < 5 * 60_000
  useEffect(() => {
    if (low) duckBus.emit({ type: 'timer', minutesLeft: 5 })
  }, [low])

  const blanks = mock.items.filter((x) => x.picked === null).length
  const flagged = mock.items.filter((x) => x.flagged).length
  if (!q) return null
  return (
    <div className="exam">
      <header className="exam__bar">
        <Chip tone="learn">{sectionTitle(item.section)}</Chip>
        <span className="exam__pos">
          Q{mock.i + 1} / {mock.items.length}
        </span>
        <span className="exam__clock" data-low={left < 5 * 60_000} role="timer" aria-live="off">
          ⏱ {fmtClock(left)}
        </span>
        <Button variant="danger" size="sm" onClick={() => setConfirm(true)}>
          Submit
        </Button>
      </header>
      <div className="exam__body">
        <section className="exam__q card" aria-label={`Question ${mock.i + 1}`}>
          <QuestionView
            key={item.qid}
            question={q}
            order={item.order}
            picked={item.picked}
            reveal={false}
            keys={!confirm}
            onPick={(p) => update((m) => pick(m, m.items[m.i].picked === p ? null : p))}
          />
          <div className="exam__nav">
            <Button
              variant="secondary"
              size="sm"
              disabled={mock.i === 0}
              onClick={() => update((m) => goTo(m, m.i - 1))}
            >
              ← Prev
            </Button>
            <Button
              variant={item.flagged ? 'xp' : 'secondary'}
              size="sm"
              aria-pressed={item.flagged}
              onClick={() => update((m) => toggleFlag(m))}
            >
              ⚑ {item.flagged ? 'Flagged' : 'Flag'}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={item.picked === null}
              onClick={() => update((m) => pick(m, null))}
            >
              Clear
            </Button>
            <Button
              size="sm"
              disabled={mock.i === mock.items.length - 1}
              onClick={() => update((m) => goTo(m, m.i + 1))}
            >
              Next →
            </Button>
          </div>
        </section>
        <nav className="palette card" aria-label="Question palette">
          <div className="palette__legend">
            <span data-k="answered">answered</span>
            <span data-k="flagged">flagged</span>
            <span data-k="blank">blank</span>
          </div>
          <div className="palette__grid">
            {mock.items.map((x, i) => (
              <button
                key={x.qid}
                type="button"
                className="pal"
                data-state={x.flagged ? 'flagged' : x.picked !== null ? 'answered' : 'blank'}
                aria-current={i === mock.i ? 'step' : undefined}
                aria-label={`Question ${i + 1}, ${x.flagged ? 'flagged' : x.picked !== null ? 'answered' : 'blank'}`}
                onClick={() => update((m) => goTo(m, i))}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </nav>
      </div>
      <Modal open={confirm} title="Submit the deploy?" onClose={() => setConfirm(false)}>
        {blanks > 0 ? (
          <p className="exam__warn">
            ⚠ {blanks} question{blanks === 1 ? ' is' : 's are'} still blank. Blank answers score
            zero.
          </p>
        ) : (
          <p>Every question has an answer.</p>
        )}
        {flagged > 0 && <p>{flagged} flagged for review.</p>}
        <p>Time left: {fmtClock(left)}</p>
        <div className="row">
          <Button variant="secondary" onClick={() => setConfirm(false)}>
            Keep working
          </Button>
          <Button variant="danger" onClick={() => submit(false)}>
            Submit now
          </Button>
        </div>
      </Modal>
    </div>
  )
}
