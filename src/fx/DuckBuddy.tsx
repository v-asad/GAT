import { useEffect, useState } from 'react'
import { Duck } from '../pixel/Duck'
import type { DuckMood } from '../pixel/duck-data'
import { duckBus } from './bus'
import { reactTo } from './duckLines'

/** Corner duck that reacts to events. pointer-events: none, so it never blocks the UI. */
export function DuckBuddy() {
  const [react, setReact] = useState<{ mood: DuckMood; line: string; id: number } | null>(null)
  useEffect(() => {
    let id = 0
    let t: ReturnType<typeof setTimeout> | undefined
    const off = duckBus.on((e) => {
      clearTimeout(t)
      setReact({ ...reactTo(e), id: ++id })
      t = setTimeout(() => setReact(null), 2600)
    })
    return () => {
      off()
      clearTimeout(t)
    }
  }, [])
  if (!react) return null
  return (
    <div className="buddy" aria-live="polite" key={react.id}>
      <p className="buddy__bubble">{react.line}</p>
      <Duck mood={react.mood} size={56} />
    </div>
  )
}
