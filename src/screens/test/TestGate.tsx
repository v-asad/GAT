import type { ReactNode } from 'react'
import { href } from '../../app/router'
import { moduleById } from '../../content'
import { testsUnlocked } from '../../core/progress'
import { useStore } from '../../core/store'
import { Duck } from '../../pixel/Duck'
import { Card } from '../../ui'
import { NotFound } from '../NotFound'

/** Blocks a module's unit tests until its lesson is complete. */
export function TestGate({ id, children }: { id: string; children: ReactNode }) {
  const open = useStore((s) => testsUnlocked(s, id))
  const m = moduleById(id)
  if (!m) return <NotFound />
  if (open) return <>{children}</>
  return (
    <Card tone="lg" className="placeholder">
      <Duck mood="sweat" size={80} />
      <h1>Tests locked</h1>
      <p>
        Read the {m.title} docs and finish the quick checks first. That unlocks this module&apos;s
        unit tests.
      </p>
      <a className="btn" href={href('learn', m.id)}>
        Read the docs
      </a>
    </Card>
  )
}
