import { href } from '../../app/router'
import { moduleById } from '../../content'
import { completeLesson } from '../../core/lessons'
import { store, useStore } from '../../core/store'
import { Duck } from '../../pixel/Duck'
import { Card } from '../../ui'
import { NotFound } from '../NotFound'
import { LessonPlayer } from './LessonPlayer'
import { QuickChecks } from './QuickChecks'

export function Lesson({ id }: { id: string }) {
  const m = moduleById(id)
  const done = useStore((s) => !!s.lessons[id]?.done)
  if (!m) return <NotFound />
  return (
    <LessonPlayer
      module={m}
      end={
        <>
          <QuickChecks module={m} onDone={() => store.set((s) => completeLesson(s, m.id))} />
          {done && (
            <Card className="lesson__done">
              <Duck mood="happy" size={56} />
              <div>
                <strong>Docs read.</strong> Unit tests for {m.title} are unlocked.
              </div>
              <a className="btn btn--pass" href={href('test', m.id)}>
                Run tests
              </a>
            </Card>
          )}
        </>
      }
    />
  )
}
