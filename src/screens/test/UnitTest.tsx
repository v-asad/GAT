import { useState } from 'react'
import { href, navigate } from '../../app/router'
import { moduleById, unitPool } from '../../content'
import { pickQuestions } from '../../core/picker'
import { nextModule } from '../../core/progress'
import { recordRun } from '../../core/answers'
import { answerReward, breakCombo, payOnce, statusReward } from '../../core/rewards'
import { store, useStore } from '../../core/store'
import { ComboMeter } from '../../quiz/ComboMeter'
import { startRun, runResult, type Run } from '../../quiz/engine'
import { RunScreen } from '../../quiz/RunScreen'
import { RunSummary } from '../../quiz/RunSummary'
import { Button, useToast } from '../../ui'

const RUN_SIZE = 10

/** A 10-question unit-test run for one module. */
export function UnitTest({ id }: { id: string }) {
  const [attempt, setAttempt] = useState(0)
  return <UnitTestRun key={attempt} id={id} onRetry={() => setAttempt((a) => a + 1)} />
}

function UnitTestRun({ id, onRetry }: { id: string; onRetry: () => void }) {
  const combo = useStore((s) => s.combo)
  const toast = useToast()
  const m = moduleById(id)!
  const [run] = useState(() => {
    const picked = pickQuestions(unitPool(id), RUN_SIZE, store.get())
    // keep the adaptive order: due bugs and unseen questions first
    return startRun('unit', picked, { module: id, shuffleQuestions: false })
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
      onAnswer={(q, correct, ms, hinted) => {
        const { state, gain } = answerReward(store.get(), q, correct, ms, Date.now(), hinted)
        store.replace(state)
        if (gain.bug?.filed) toast({ text: 'Bug filed. Squash it in the backlog.', ms: 2000 })
        if (gain.bug?.squashed)
          toast({ text: 'Bug squashed!', xp: gain.bug.bounty ? 25 : undefined, ms: 2500 })
      }}
      onFinish={(r) => {
        const res = runResult(r)
        const before = store.get()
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
        const gain = statusReward(before, store.get(), id)
        if (gain) {
          const key = gain.reason === 'LTS release' ? `lts:${id}` : `green:${id}`
          store.set((s) => payOnce(s, key, gain.xp))
          toast({ text: `${m.title}: ${gain.reason}`, xp: gain.xp })
        }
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
