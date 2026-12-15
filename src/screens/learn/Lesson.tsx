import { moduleById } from '../../content'
import { completeLesson } from '../../core/lessons'
import { store } from '../../core/store'
import { NotFound } from '../NotFound'
import { Button, Card } from '../../ui'
import { LessonPlayer } from './LessonPlayer'

export function Lesson({ id }: { id: string }) {
  const m = moduleById(id)
  if (!m) return <NotFound />
  return (
    <LessonPlayer
      module={m}
      end={
        <Card tone="lg" className="lcard">
          <h2>That is the whole lesson</h2>
          <Button variant="pass" onClick={() => store.set((s) => completeLesson(s, m.id))}>
            Mark as read
          </Button>
        </Card>
      }
    />
  )
}
