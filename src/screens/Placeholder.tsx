import { Duck } from '../pixel/Duck'
import type { DuckMood } from '../pixel/duck-data'
import { Card, Chip } from '../ui'

interface Props {
  title: string
  body: string
  release: string
  mood?: DuckMood
}

/** Stand-in for screens that arrive in later releases. */
export function Placeholder({ title, body, release, mood = 'idle' }: Props) {
  return (
    <Card tone="lg" className="placeholder">
      <Duck mood={mood} size={96} />
      <h1>{title}</h1>
      <p>{body}</p>
      <Chip tone="xp">Ships in {release}</Chip>
    </Card>
  )
}
