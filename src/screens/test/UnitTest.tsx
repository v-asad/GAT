import { useState } from 'react'
import { navigate } from '../../app/router'
import { moduleById, unitPool } from '../../content'
import { recordAnswer, recordRun } from '../../core/answers'
import { store } from '../../core/store'
import { startRun, runResult, type Run } from '../../quiz/engine'
import { RunScreen } from '../../quiz/RunScreen'
import { Button, Card } from '../../ui'

export const RUN_SIZE = 10

/** A 10-question unit-test run for one module. */
export function UnitTest({ id }: { id: string }) {
  const m = moduleById(id)!
  const [run] = useState(() => {
    const r = startRun('unit', unitPool(id), { module: id })
    return { ...r, items: r.items.slice(0, RUN_SIZE) }
  })
  const [finished, setFinished] = useState<Run | null>(null)

  if (finished) {
    const r = runResult(finished)
    return (
      <Card tone="lg" className="placeholder">
        <h1>
          {r.right} / {r.total} passed
        </h1>
        <div className="row">
          <Button onClick={() => navigate('test')}>Back to tests</Button>
        </div>
      </Card>
    )
  }
  return (
    <RunScreen
      title={`${m.title} · unit tests`}
      initial={run}
      onAnswer={(q, correct) => store.set((s) => recordAnswer(s, q, correct))}
      onFinish={(r) => {
        const res = runResult(r)
        store.set((s) =>
          recordRun(s, {
            id: r.id,
            kind: 'unit',
            module: id,
            at: Date.now(),
            total: res.total,
            right: res.right,
            ms: res.ms,
          }),
        )
        setFinished(r)
      }}
      onQuit={() => navigate('test')}
    />
  )
}
