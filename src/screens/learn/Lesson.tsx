import { href } from '../../app/router'
import { moduleById } from '../../content'
import { completeLesson } from '../../core/lessons'
import { addXp } from '../../core/rewards'
import { questEvent } from '../../core/quests'
import { xpFor } from '../../core/xp'
import { store, useStore } from '../../core/store'
import { Duck } from '../../pixel/Duck'
import { Card, useToast } from '../../ui'
import { NotFound } from '../NotFound'
import { LessonPlayer } from './LessonPlayer'
import { duckBus } from '../../fx/bus'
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
              if (was) return
              const xp = xpFor({ type: 'lesson' })
              store.set((s) =>
                questEvent(addXp(completeLesson(s, m.id), xp), { type: 'lesson', module: m.id }),
              )
              toast({ text: `Docs read. Unit tests unlocked: ${m.title}`, xp })
              duckBus.emit({ type: 'unlock' })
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
