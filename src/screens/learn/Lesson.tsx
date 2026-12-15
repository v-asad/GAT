import { href } from '../../app/router'
import { moduleById } from '../../content'
import { completeLesson } from '../../core/lessons'
import { store, useStore } from '../../core/store'
import { Duck } from '../../pixel/Duck'
import { Card, useToast } from '../../ui'
import { NotFound } from '../NotFound'
import { LessonPlayer } from './LessonPlayer'
import { QuickChecks } from './QuickChecks'

export function Lesson({ id }: { id: string }) {
  const m = moduleById(id)
  const done = useStore((s) => !!s.lessons[id]?.done)
  const toast = useToast()
  if (!m) return <NotFound />
  return (
    <LessonPlayer
      module={m}
      end={
        <>
          <QuickChecks
            module={m}
            onDone={() => {
              const was = store.get().lessons[m.id]?.done
              store.set((s) => completeLesson(s, m.id))
              if (!was) toast({ text: `Unit tests unlocked: ${m.title}` })
            }}
          />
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
