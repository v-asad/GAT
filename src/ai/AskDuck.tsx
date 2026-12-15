import { useEffect, useRef, useState } from 'react'
import type { Question } from '../content/types'
import { Duck } from '../pixel/Duck'
import { Button } from '../ui'
import { aiError } from './claude'
import { useAi } from './key'
import { askTutor, type TutorMode } from './tutor'
import './ai.css'

interface Props {
  question: Question
  order?: number[]
  answered: boolean
  /** Called when help is used before answering (halves the XP for this question). */
  onHint?: () => void
}

/**
 * Ask Claude about the current question. After answering it is free: the fastest method or
 * another explanation. Before answering it gives a hint only, and that halves the XP.
 */
export function AskDuck({ question, order, answered, onHint }: Props) {
  const ai = useAi()
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const abort = useRef<AbortController | null>(null)
  useEffect(() => () => abort.current?.abort(), [])
  if (!ai) return null

  const ask = async (mode: TutorMode) => {
    abort.current?.abort()
    const ctl = new AbortController()
    abort.current = ctl
    if (mode === 'hint') onHint?.()
    setText('')
    setErr(null)
    setBusy(true)
    try {
      await askTutor(ai, question, mode, order, (t) => setText((x) => x + t), ctl.signal)
    } catch (e) {
      if (!ctl.signal.aborted) setErr(aiError(e))
    } finally {
      if (abort.current === ctl) setBusy(false)
    }
  }

  return (
    <div className="ask">
      <div className="ask__btns">
        {answered ? (
          <>
            <Button variant="secondary" size="sm" disabled={busy} onClick={() => ask('fastest')}>
              🦆 Fastest method
            </Button>
            <Button variant="secondary" size="sm" disabled={busy} onClick={() => ask('explain')}>
              🦆 Explain it differently
            </Button>
          </>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            disabled={busy}
            title="Asks Claude for a hint. Halves the XP for this question."
            onClick={() => ask('hint')}
          >
            🦆 Ask the duck (½ XP)
          </Button>
        )}
      </div>
      {(text || busy || err) && (
        <div className="ask__reply" aria-live="polite" aria-busy={busy}>
          <Duck mood={err ? 'dead' : busy ? 'sweat' : 'happy'} size={40} />
          <p>{err ?? (text || 'Thinking…')}</p>
        </div>
      )}
    </div>
  )
}
