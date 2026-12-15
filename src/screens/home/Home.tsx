import { QuestPanel } from './QuestPanel'
import { ReadinessCard } from './ReadinessCard'
import './home.css'

/** Home dashboard. */
export function Home() {
  return (
    <div className="home">
      <header className="screen-head">
        <h1>Ship your brain to prod</h1>
      </header>
      <div className="home__grid">
        <ReadinessCard />
        <QuestPanel />
      </div>
    </div>
  )
}
