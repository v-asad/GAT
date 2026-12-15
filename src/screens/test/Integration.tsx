import { href } from '../../app/router'
import { moduleById } from '../../content'
import {
  buildIntegration,
  integrationUnlocked,
  INTEGRATION_MIN_GREEN,
} from '../../core/integration'
import { store, useStore } from '../../core/store'
import { Duck } from '../../pixel/Duck'
import { questionById } from '../../content'
import { Button, Card, Chip } from '../../ui'
import { RunFlow } from './RunFlow'

/** Mixed runs across every passing module. */
export function Integration() {
  const open = useStore(integrationUnlocked)
  if (!open)
    return (
      <Card tone="lg" className="placeholder">
        <Duck mood="sweat" size={80} />
        <h1>Integration tests locked</h1>
        <p>
          Get {INTEGRATION_MIN_GREEN} modules to passing (80%+ on a unit test) to unlock mixed runs
          across everything you have learned.
        </p>
        <a className="btn" href={href('test')}>
          Back to unit tests
        </a>
      </Card>
    )
  return (
    <RunFlow
      kind="integration"
      title="Integration tests"
      back="test"
      build={() => buildIntegration(store.get())}
      extra={(run) => {
        const mix: Record<string, number> = {}
        for (const it of run.items) {
          const m = questionById(it.qid)?.module ?? '?'
          mix[m] = (mix[m] ?? 0) + 1
        }
        return (
          <div className="mix" aria-label="Module mix">
            {Object.entries(mix).map(([m, n]) => (
              <Chip key={m}>
                {moduleById(m)?.title ?? m} × {n}
              </Chip>
            ))}
          </div>
        )
      }}
      actions={(retry) => (
        <>
          <Button onClick={retry}>Run again</Button>
          <a className="btn btn--secondary" href={href('test')}>
            All tests
          </a>
        </>
      )}
    />
  )
}
