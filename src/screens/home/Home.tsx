import { QuestPanel } from './QuestPanel'
import { ReadinessCard } from './ReadinessCard'
import { Plan } from './Plan'
import { href } from '../../app/router'
import './home.css'

/** Home dashboard. */
export function Home({ view }: { view?: string }) {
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
  return (
    <div className="home">
      <header className="screen-head">
        <h1>Ship your brain to prod</h1>
      </header>
      <div className="home__grid">
        <ReadinessCard />
        <QuestPanel />
      </div>
      <section className="home__plan" aria-labelledby="plan-h">
        <h2 id="plan-h">
          Today&apos;s plan <a href={href('home', 'plan')}>full plan →</a>
        </h2>
        <Plan compact />
      </section>
    </div>
  )
}
