import { useState } from 'react'
import { buildMock, type MockKind } from '../../core/mock'
import { store, useStore } from '../../core/store'
import { Duck } from '../../pixel/Duck'
import { Button, Card, ProgressBar } from '../../ui'
import { examOf } from '../../core/exam'
import { deployGate } from '../../core/gate'
import { useScrollTop } from '../../lib/useScrollTop'
import { href } from '../../app/router'
import { Exam } from './Exam'
import { BossFight } from './BossFight'
import { Postmortem } from './Postmortem'
import { Proctor } from '../../pixel/Proctor'
import { RELEASE_GATE_SCORE } from '../../core/levels'
import './deploy.css'

/** Deploy to prod: start a mock, take it, then see the result. */
export function Deploy() {
  const mock = useStore((s) => s.mock)
  const mocks = useStore((s) => s.mocks)
  const [lastId, setLastId] = useState<string | null>(null)
  const [viewId, setViewId] = useState<string | null>(null)
  useScrollTop(lastId ?? viewId)
  const start = (kind: MockKind) => store.set((s) => ({ ...s, mock: buildMock(s, kind) }))

  const state = useStore((s) => s)
  const gate = deployGate(state)
  const specs = examOf(state).mocks
  if (mock) return <Exam mock={mock} onSubmitted={setLastId} />
  const last = mocks.find((m) => m.id === (viewId ?? lastId))
  return (
    <div className="deploy">
      <header className="screen-head">
        <h1>Deploy to prod</h1>
        <p>Exam conditions: one timer, no feedback until you submit, flag and jump freely.</p>
      </header>
      {last ? (
        <div className="deploy__last">
          <BossFight result={last} />
          <Postmortem result={last} />
        </div>
      ) : (
        <Card tone="lg" className="deploy__boss">
          <Proctor size={112} />
          <div>
            <h2>Boss: The Proctor</h2>
            <p>
              Every correct answer is a hit. Score {RELEASE_GATE_SCORE}% on a full deploy to defeat
              him and unlock v1.0.
            </p>
          </div>
        </Card>
      )}
      {!gate.open && (
        <Card className="gate">
          <h2>🔒 Deploy is gated</h2>
          <p>
            Prod opens when <b>{gate.needed} modules are green</b> (passing or LTS) — you have{' '}
            <b>
              {gate.green}/{gate.needed}
            </b>
            . It also opens automatically on the eve of your exam
            {gate.days !== null ? ` (${gate.days} days away)` : ''}.
          </p>
          <ProgressBar
            value={gate.green}
            max={gate.needed}
            label="Green modules"
            color="var(--pass)"
          />
          <div className="row row--start">
            <a className="btn" href={href('test')}>
              Turn builds green
            </a>
            <Button
              variant="secondary"
              onClick={() => store.set((s) => ({ ...s, forceDeploy: true }))}
            >
              git push --force (deploy anyway)
            </Button>
          </div>
        </Card>
      )}
      {gate.open && gate.reason !== 'green' && (
        <p className="gate__note">
          {gate.reason === 'eve'
            ? 'Exam eve: deploy is open whatever your build status.'
            : `Force-deployed with ${gate.green}/${gate.needed} green modules. Misses still flow back as bugs.`}
        </p>
      )}
      <div className="deploy__options" hidden={!gate.open}>
        {(Object.keys(specs) as MockKind[]).map((k) => (
          <Card key={k} className="deploy__opt">
            <Duck mood={k === 'full' ? 'sweat' : 'idle'} size={56} />
            <h2>{k === 'full' ? 'Full deploy' : 'Canary release'}</h2>
            <p>{specs[k].label}</p>
            <Button variant={k === 'full' ? 'danger' : 'primary'} onClick={() => start(k)}>
              Start {k === 'full' ? 'full mock' : 'canary'}
            </Button>
          </Card>
        ))}
      </div>
      {mocks.length > 0 && (
        <section className="deploy__history" aria-labelledby="hist-h">
          <h2 id="hist-h">Deploy history</h2>
          <ul>
            {[...mocks].reverse().map((m) => (
              <li key={m.id}>
                <button type="button" className="linkish" onClick={() => setViewId(m.id)}>
                  {new Date(m.at).toLocaleString()} · {m.kind} · <b>{m.score}%</b>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
