import { useState } from 'react'
import { href, navigate } from '../../app/router'
import { moduleById, unitPool } from '../../content'
import { nextModule } from '../../core/progress'
import { recordRun } from '../../core/answers'
import { answerReward, breakCombo } from '../../core/rewards'
import { store, useStore } from '../../core/store'
import { ComboMeter } from '../../quiz/ComboMeter'
import { startRun, runResult, type Run } from '../../quiz/engine'
import { RunScreen } from '../../quiz/RunScreen'
import { RunSummary } from '../../quiz/RunSummary'
import { Button } from '../../ui'

const RUN_SIZE = 10

/** A 10-question unit-test run for one module. */
export function UnitTest({ id }: { id: string }) {
  const [attempt, setAttempt] = useState(0)
  return <UnitTestRun key={attempt} id={id} onRetry={() => setAttempt((a) => a + 1)} />
}

function UnitTestRun({ id, onRetry }: { id: string; onRetry: () => void }) {
  const combo = useStore((s) => s.combo)
  const m = moduleById(id)!
  const [run] = useState(() => {
    const r = startRun('unit', unitPool(id), { module: id })
    return { ...r, items: r.items.slice(0, RUN_SIZE) }
  })
  const [finished, setFinished] = useState<Run | null>(null)

  if (finished) {
    const nx = nextModule(store.get(), id)
    return (
      <RunSummary
        run={finished}
        title={m.title}
        actions={
          <>
            <Button onClick={onRetry}>Retry</Button>
            {nx && (
              <a
                className="btn btn--secondary"
                href={nx.test ? href('test', nx.id) : href('learn', nx.id)}
              >
                {nx.test ? 'Next module' : 'Read next lesson'}: {moduleById(nx.id)?.title}
              </a>
            )}
            <a className="btn btn--secondary" href={href('test')}>
              All tests
            </a>
          </>
        }
      />
    )
  }
  return (
    <RunScreen
      title={`${m.title} · unit tests`}
      initial={run}
      onAnswer={(q, correct, ms) => store.set((s) => answerReward(s, q, correct, ms).state)}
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
      aside={<ComboMeter combo={combo} />}
      onQuit={() => {
        store.set(breakCombo)
        navigate('test')
      }}
    />
  )
}
