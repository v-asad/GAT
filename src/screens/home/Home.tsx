import { href } from '../../app/router'
import { countdown, todayQueue } from '../../core/queue'
import { daysToExam } from '../../core/gate'
import { startSprint } from '../../core/sprint'
import { store, useStore } from '../../core/store'
import { levelFor } from '../../core/levels'
import { useNow } from '../../lib/useNow'
import { Duck } from '../../pixel/Duck'
import { Button, Card } from '../../ui'
import { Plan } from './Plan'
import { QuestPanel } from './QuestPanel'
import { ReadinessCard } from './ReadinessCard'
import './home.css'

/** Home: countdown, today's queue with a one-tap sprint, readiness, quests and the plan. */
export function Home({ view }: { view?: string }) {
  const state = useStore((s) => s)
  const now = useNow(60_000)
  if (view === 'plan')
    return (
      <div className="home">
        <header className="screen-head">
          <a href={href('home')} className="lesson__back">
            ← Home
          </a>
          <h1>Study plan</h1>
          <p>Built from your exam date. Blocks tick themselves off as you do the work.</p>
        </header>
        <Plan />
      </div>
    )
  const date = new Date(now)
  const queue = todayQueue(state, date)
  const cd = countdown(state, date)
  const next = queue[0]
  const sprinting = state.sprint.phase === 'focus'
  const lvl = levelFor(state.xp, state.bestMock)
  return (
    <div className="home">
      <Card tone="lg" className="hero">
        <Duck mood={queue.length ? 'cool' : 'star'} size={96} />
        <div className="hero__text">
          <p className="hero__kicker">
            v{lvl.version} · {lvl.title}
          </p>
          <h1>Ship your brain to prod</h1>
          {cd ? (
            <p className="hero__cd" aria-live="off">
              {daysToExam(state, date) === 1 && cd.days === 0 && cd.hours === 0 ? (
                <b>Exam tomorrow. Get some sleep.</b>
              ) : cd.days === 0 && cd.hours === 0 ? (
                <b>Exam day. You've got this.</b>
              ) : (
                <>
                  <b>{cd.days}</b>d <b>{cd.hours}</b>h until the exam
                </>
              )}
            </p>
          ) : (
            <p className="hero__cd">
              <a href={href('settings')}>Set your exam date</a> to get a countdown and plan.
            </p>
          )}
        </div>
        {next ? (
          <Button
            variant="xp"
            className="hero__go"
            onClick={() => {
              if (!sprinting) store.set((s) => startSprint(s))
              window.location.hash = next.to
            }}
          >
            {sprinting ? 'Continue' : 'Start sprint'} → {next.title}
          </Button>
        ) : (
          <p className="hero__clear">Queue clear for today. Take a canary mock or rest.</p>
        )}
      </Card>

      <section aria-labelledby="queue-h" className="queue">
        <h2 id="queue-h">Today&apos;s queue</h2>
        {queue.length ? (
          <ol>
            {queue.map((q) => (
              <li key={q.key}>
                <a href={q.to}>
                  <b>{q.title}</b>
                  <span>{q.detail}</span>
                </a>
              </li>
            ))}
          </ol>
        ) : (
          <p>Nothing left. Ship it.</p>
        )}
        <a className="queue__plan" href={href('home', 'plan')}>
          See the full plan →
        </a>
      </section>

      <div className="home__grid">
        <ReadinessCard />
        <QuestPanel />
      </div>
    </div>
  )
}
