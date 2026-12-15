import { useEffect, useRef } from 'react'
import { ensureQuests, questTitle } from '../../core/quests'
import { store, useStore } from '../../core/store'
import { localDay } from '../../core/gate'
import { Card, Chip, ProgressBar, useToast } from '../../ui'
import { XP } from '../../core/xp'
import './home.css'

/** Today's three quests with live progress. */
export function QuestPanel() {
  const board = useStore((s) => s.quests)
  useEffect(() => {
    if (board?.day !== localDay()) store.set((s) => ensureQuests(s))
  }, [board?.day])
  if (!board) return null
  return (
    <Card className="quests" aria-labelledby="quests-h">
      <h2 id="quests-h">
        Daily quests <Chip tone="xp">+{XP.quest} XP each</Chip>
      </h2>
      <ul>
        {board.list.map((q) => (
          <li key={q.id} data-done={q.done}>
            <span className="quests__title">
              {q.done ? '✓ ' : ''}
              {questTitle(q)}
            </span>
            <ProgressBar
              value={q.progress}
              max={q.target}
              label={questTitle(q)}
              text={`${q.progress}/${q.target}`}
              color={q.done ? 'var(--pass)' : 'var(--xp)'}
            />
          </li>
        ))}
      </ul>
      <p className="quests__reset">New quests at local midnight.</p>
    </Card>
  )
}

/** Toasts when a quest completes anywhere in the app. */
export function QuestToaster() {
  const done = useStore(
    (s) =>
      s.quests?.list
        .filter((q) => q.done)
        .map((q) => q.id)
        .join() ?? '',
  )
  const day = useStore((s) => s.quests?.day)
  const prev = useRef({ day, done })
  const toast = useToast()
  useEffect(() => {
    const p = prev.current
    prev.current = { day, done }
    if (p.day !== day) return
    const fresh = done.split(',').filter((id) => id && !p.done.split(',').includes(id))
    const list = store.get().quests?.list ?? []
    for (const id of fresh) {
      const q = list.find((x) => x.id === id)
      if (q) toast({ text: `Quest complete: ${questTitle(q)}`, xp: XP.quest })
    }
  }, [done, day, toast])
  return null
}
