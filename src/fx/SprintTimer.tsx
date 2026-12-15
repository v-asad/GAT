import { useEffect } from 'react'
import { startSprint, stopSprint, tickSprint } from '../core/sprint'
import { store, useStore } from '../core/store'
import { fmtClock } from '../lib/clock'
import { useNow } from '../lib/useNow'
import { Duck } from '../pixel/Duck'
import { Button, Modal } from '../ui'
import { play } from './sound'

/** Top-bar sprint chip. Time is absolute, so it keeps running in the background. */
export function SprintChip() {
  const sp = useStore((s) => s.sprint)
  const sound = useStore((s) => s.settings.sound)
  const now = useNow(1000)
  useEffect(() => {
    if (sp.phase !== 'idle' && now >= sp.endsAt) {
      store.set((s) => tickSprint(s, now))
      if (sound) play(sp.phase === 'focus' ? 'levelup' : 'coin')
    }
  }, [now, sp.phase, sp.endsAt, sound])
  if (sp.phase === 'idle')
    return (
      <button
        type="button"
        className="sprint-chip"
        onClick={() => store.set((s) => startSprint(s))}
      >
        ▶ Sprint
      </button>
    )
  return (
    <button
      type="button"
      className="sprint-chip"
      data-phase={sp.phase}
      title="Stop the sprint"
      aria-label={`${sp.phase === 'focus' ? 'Focus sprint' : 'Break'}: ${fmtClock(sp.endsAt - now)} left. Stop.`}
      onClick={() => store.set(stopSprint)}
    >
      {sp.phase === 'focus' ? '●' : '☕'} {fmtClock(Math.max(0, sp.endsAt - now))}
    </button>
  )
}

/** Recap shown when a sprint ends: XP earned, streak, and the break length. */
export function SprintRecap() {
  const sp = useStore((s) => s.sprint)
  const open = sp.phase === 'break' && !!sp.recap
  const close = () => store.set((s) => ({ ...s, sprint: { ...s.sprint, recap: null } }))
  return (
    <Modal open={open} title="Sprint shipped" onClose={close}>
      {sp.recap && (
        <div className="recap">
          <Duck mood="cool" size={72} />
          <ul>
            <li>
              <b>+{sp.recap.xp}</b> XP this sprint
            </li>
            <li>
              <b>▲ {sp.recap.streak}d</b> uptime
            </li>
            <li>
              <b>{sp.done}</b> sprints shipped
            </li>
          </ul>
          <p>
            {sp.recap.long
              ? 'Four down. Take a long 15-minute break: walk, water, no screens.'
              : 'Take 5 minutes. Stand up, stretch, look at something far away.'}
          </p>
          <div className="row">
            <Button variant="secondary" onClick={() => store.set(stopSprint)}>
              End session
            </Button>
            <Button onClick={close}>Start break</Button>
          </div>
        </div>
      )}
    </Modal>
  )
}
