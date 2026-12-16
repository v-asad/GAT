import { useState } from 'react'
import type { Difficulty } from '../content/types'
import { examModules } from '../core/exam'
import { store, useStore } from '../core/store'
import { Button, Card, Chip, useToast } from '../ui'
import { aiError } from './claude'
import { generate, type GenResult } from './generate'
import { useAi } from './key'

/** Generate extra questions with Claude. Only rendered when an API key is set. */
export function AiLab() {
  const ai = useAi()
  const toast = useToast()
  const count = useStore((s) => s.aiBank.length)
  const mods = useStore(examModules)
  const [mod, setMod] = useState(mods[0].id)
  const [diff, setDiff] = useState<Difficulty>(2)
  const [n, setN] = useState(5)
  const [busy, setBusy] = useState(false)
  const [last, setLast] = useState<GenResult | null>(null)
  if (!ai) return null
  return (
    <Card className="lab" aria-labelledby="lab-h">
      <h2 id="lab-h">
        AI question lab <Chip tone="learn">{count} AI questions saved</Chip>
      </h2>
      <p className="set__help">
        Claude writes new questions, then a second blind call re-solves each one. Any question where
        the answers disagree is dropped. Kept questions join your unit tests and mocks (hand-checked
        questions are still preferred in mocks).
      </p>
      <div className="lab__row">
        <label className="field">
          <span>Module</span>
          <select value={mod} onChange={(e) => setMod(e.target.value)}>
            {mods.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Difficulty</span>
          <select value={diff} onChange={(e) => setDiff(Number(e.target.value) as Difficulty)}>
            <option value={1}>Easy</option>
            <option value={2}>Medium</option>
            <option value={3}>Hard</option>
          </select>
        </label>
        <label className="field">
          <span>How many</span>
          <select value={n} onChange={(e) => setN(Number(e.target.value))}>
            {[3, 5, 8, 10].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <Button
          disabled={busy}
          onClick={async () => {
            setBusy(true)
            setLast(null)
            try {
              const r = await generate(ai, mod, diff, n)
              store.set((s) => ({ ...s, aiBank: [...s.aiBank, ...r.kept] }))
              setLast(r)
              toast({ text: `Kept ${r.kept.length}, dropped ${r.dropped.length}.` })
            } catch (e) {
              toast({ text: aiError(e), ms: 6000 })
            } finally {
              setBusy(false)
            }
          }}
        >
          {busy ? 'Generating and re-checking…' : 'Generate'}
        </Button>
      </div>
      {last && last.dropped.length > 0 && (
        <details>
          <summary>Dropped {last.dropped.length}</summary>
          <ul>
            {last.dropped.map((d, i) => (
              <li key={i}>
                {d.draft.q?.slice(0, 80)} — <i>{d.reason}</i>
              </li>
            ))}
          </ul>
        </details>
      )}
    </Card>
  )
}
