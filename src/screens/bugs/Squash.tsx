import { href } from '../../app/router'
import { buildSquash } from '../../core/squash'
import { store } from '../../core/store'
import { Button } from '../../ui'
import { RunFlow } from '../test/RunFlow'

export function Squash() {
  return (
    <RunFlow
      kind="squash"
      title="Squash run"
      back="bugs"
      build={() => buildSquash(store.get())}
      actions={(retry) => (
        <>
          <Button onClick={retry}>Squash more</Button>
          <a className="btn btn--secondary" href={href('bugs')}>
            Backlog
          </a>
        </>
      )}
    />
  )
}
