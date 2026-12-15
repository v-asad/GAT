import { readiness } from '../../core/readiness'
import { useStore } from '../../core/store'
import { Card } from '../../ui'

const LABEL = { verbal: 'Verbal', quant: 'Quant', analytical: 'Analytical' } as const

/** Projected score with its 90% range drawn on a 0–100 track. */
export function ReadinessCard() {
  const state = useStore((s) => s)
  const r = readiness(state)
  return (
    <Card className="ready" aria-labelledby="ready-h">
      <h2 id="ready-h">Projected score</h2>
      <p className="ready__score">
        {r.score}
        <small>/100</small>
      </p>
      <div
        className="ready__track"
        role="img"
        aria-label={`Projected ${r.score} out of 100, likely between ${r.low} and ${r.high}`}
      >
        <span className="ready__range" style={{ left: `${r.low}%`, width: `${r.high - r.low}%` }} />
        <span className="ready__dot" style={{ left: `${r.score}%` }} />
      </div>
      <p className="ready__range-text">
        90% range {r.low}–{r.high} · based on {r.answers} answers
        {r.answers < 30 && ' (answer more to narrow it)'}
      </p>
      <ul className="ready__secs">
        {(Object.keys(LABEL) as (keyof typeof LABEL)[]).map((k) => (
          <li key={k}>
            {LABEL[k]} <b>{Math.round(r.sections[k].p * 100)}%</b>
            <small> × {Math.round(r.sections[k].weight * 100)}%</small>
          </li>
        ))}
      </ul>
    </Card>
  )
}
