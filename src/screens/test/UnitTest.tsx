import { href } from '../../app/router'
import { moduleById, unitPool } from '../../content'
import { pickQuestions } from '../../core/picker'
import { nextModule } from '../../core/progress'
import { store } from '../../core/store'
import { Button } from '../../ui'
import { RunFlow } from './RunFlow'

const RUN_SIZE = 10

/** A 10-question unit-test run for one module, picked adaptively. */
export function UnitTest({ id }: { id: string }) {
  const m = moduleById(id)!
  return (
    <RunFlow
      kind="unit"
      module={id}
      title={`${m.title} · unit tests`}
      back="test"
      build={() => pickQuestions(unitPool(id), RUN_SIZE, store.get())}
      actions={(retry) => {
        const nx = nextModule(store.get(), id)
        return (
          <>
            <Button onClick={retry}>Retry</Button>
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
        )
      }}
    />
  )
}
