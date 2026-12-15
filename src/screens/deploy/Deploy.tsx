import { useState } from 'react'
import { buildMock, MOCK_SPEC, type MockKind } from '../../core/mock'
import { store, useStore } from '../../core/store'
import { Duck } from '../../pixel/Duck'
import { Button, Card } from '../../ui'
import { Exam } from './Exam'
import './deploy.css'

/** Deploy to prod: start a mock, take it, then see the result. */
export function Deploy() {
  const mock = useStore((s) => s.mock)
  const mocks = useStore((s) => s.mocks)
  const [lastId, setLastId] = useState<string | null>(null)
  const start = (kind: MockKind) => store.set((s) => ({ ...s, mock: buildMock(s, kind) }))

  if (mock) return <Exam mock={mock} onSubmitted={setLastId} />
  const last = mocks.find((m) => m.id === lastId)
  return (
    <div className="deploy">
      <header className="screen-head">
        <h1>Deploy to prod</h1>
        <p>Exam conditions: one timer, no feedback until you submit, flag and jump freely.</p>
      </header>
      {last && (
        <Card tone="lg" className="deploy__last">
          <h2>
            Score {last.score}% · {last.right}/{last.total}
          </h2>
        </Card>
      )}
      <div className="deploy__options">
        {(Object.keys(MOCK_SPEC) as MockKind[]).map((k) => (
          <Card key={k} className="deploy__opt">
            <Duck mood={k === 'full' ? 'sweat' : 'idle'} size={56} />
            <h2>{k === 'full' ? 'Full deploy' : 'Canary release'}</h2>
            <p>{MOCK_SPEC[k].label}</p>
            <Button variant={k === 'full' ? 'danger' : 'primary'} onClick={() => start(k)}>
              Start {k === 'full' ? 'full mock' : 'canary'}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  )
}
