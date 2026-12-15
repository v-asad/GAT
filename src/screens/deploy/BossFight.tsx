import { useEffect, useState } from 'react'
import type { MockResult } from '../../core/mock'
import { reducedMotion } from '../../fx/motion'
import { Duck } from '../../pixel/Duck'
import { Proctor } from '../../pixel/Proctor'
import { verdict } from './verdict'
import { ProgressBar } from '../../ui'

/** Reveals hits one by one: every correct answer knocks HP off The Proctor. */
export function BossFight({ result }: { result: MockResult }) {
  const target = result.right
  const [hits, setHits] = useState(() => (reducedMotion() ? target : 0))
  useEffect(() => {
    if (hits >= target) return
    const step = Math.max(1, Math.ceil(target / 30))
    const t = setTimeout(() => setHits((h) => Math.min(target, h + step)), 45)
    return () => clearTimeout(t)
  }, [hits, target])
  const done = hits >= target
  const hp = Math.max(0, 100 - Math.round((hits / result.total) * 100))
  const v = verdict(result.score)
  return (
    <div className="boss" data-done={done}>
      <div className="boss__arena">
        <div className="boss__fighter">
          <Duck mood={done ? v.duck : 'idle'} size={88} />
          <span className="boss__name">Quack</span>
        </div>
        <span className="boss__vs" aria-hidden="true">
          VS
        </span>
        <div className="boss__fighter" data-hit={!done && hits > 0}>
          <Proctor mood={done ? v.boss : hits > 0 ? 'hurt' : 'idle'} size={104} />
          <span className="boss__name">The Proctor</span>
        </div>
      </div>
      <ProgressBar
        value={hp}
        max={100}
        label="The Proctor's HP"
        text={`HP ${hp}`}
        color="var(--fail)"
      />
      <p className="boss__hits" aria-live="polite">
        {done ? (
          <>
            <b>{result.score}%</b> · {result.right} hits of {result.total} · {v.title}
          </>
        ) : (
          <>−{hits} HP…</>
        )}
      </p>
    </div>
  )
}
