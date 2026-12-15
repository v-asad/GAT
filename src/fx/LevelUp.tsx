import { useEffect, useRef, useState } from 'react'
import { levelFor, type Level } from '../core/levels'
import { useStore } from '../core/store'
import { Duck } from '../pixel/Duck'
import { Button, Modal } from '../ui'
import { Confetti } from './Confetti'
import { duckBus } from './bus'

/** Shows a release-notes style modal with confetti whenever the learner reaches a new version. */
export function LevelUp() {
  const level = useStore((s) => levelFor(s.xp, s.bestMock).index)
  const xp = useStore((s) => s.xp)
  const bestMock = useStore((s) => s.bestMock)
  const prev = useRef(level)
  const [shown, setShown] = useState<Level | null>(null)
  useEffect(() => {
    if (level > prev.current) {
      const l = levelFor(xp, bestMock)
      setShown(l)
      duckBus.emit({ type: 'levelup', version: l.version })
    }
    prev.current = level
  }, [level, xp, bestMock])
  return (
    <Modal open={!!shown} title="New release shipped" onClose={() => setShown(null)}>
      {shown && (
        <div className="levelup">
          <Confetti seed={shown.index + 1} />
          <Duck mood="star" size={96} />
          <p className="levelup__v">v{shown.version}</p>
          <p className="levelup__t">{shown.title}</p>
          <p>
            You are now running v{shown.version}.{' '}
            {shown.index < 9
              ? `${(shown.next - shown.xp).toLocaleString()} XP to the next release.`
              : 'Exam-ready. Ship it.'}
          </p>
          <Button variant="xp" onClick={() => setShown(null)} autoFocus>
            Keep shipping
          </Button>
        </div>
      )}
    </Modal>
  )
}
