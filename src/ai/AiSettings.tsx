import { useState } from 'react'
import { Button, Card, useToast } from '../ui'
import { aiError, testKey } from './claude'
import { MODELS, setAi, useAi, type ModelId } from './key'

/** Bring-your-own Claude API key. Stored only in this browser. */
export function AiSettings() {
  const ai = useAi()
  const toast = useToast()
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <Card className="set" aria-labelledby="ai-h">
      <h2 id="ai-h">Claude AI (optional)</h2>
      <p className="set__help">
        Add your own Claude API key to unlock AI question generation and the &ldquo;Ask the
        duck&rdquo; tutor. Without a key everything else works and AI features stay hidden.
      </p>
      <p className="set__warn" role="note">
        ⚠ The key is saved in this browser&apos;s localStorage only. It is not in exports and is
        sent nowhere except api.anthropic.com. Anyone with access to this browser profile can read
        it, so only use it on your own device, and set a spend limit on the key. Remove it when
        you&apos;re done.
      </p>
      {ai ? (
        <>
          <p>
            Key saved:{' '}
            <code>
              {ai.key.slice(0, 10)}…{ai.key.slice(-4)}
            </code>
          </p>
          <label className="field">
            <span>Model</span>
            <select
              value={ai.model}
              onChange={(e) => setAi({ ...ai, model: e.target.value as ModelId })}
            >
              {MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>
          <div className="row row--start">
            <Button
              variant="secondary"
              disabled={busy}
              onClick={async () => {
                setBusy(true)
                try {
                  await testKey(ai)
                  toast({ text: 'Key works. Quack!' })
                } catch (e) {
                  toast({ text: aiError(e), ms: 6000 })
                } finally {
                  setBusy(false)
                }
              }}
            >
              {busy ? 'Testing…' : 'Test key'}
            </Button>
            <Button variant="danger" onClick={() => setAi(null)}>
              Remove key
            </Button>
          </div>
        </>
      ) : (
        <form
          className="row row--start"
          onSubmit={(e) => {
            e.preventDefault()
            const key = draft.trim()
            if (!key) return
            setAi({ key, model: MODELS[0].id })
            setDraft('')
            toast({ text: 'Key saved in this browser.' })
          }}
        >
          <label className="field" style={{ flex: 1 }}>
            <span>Claude API key</span>
            <input
              type="password"
              autoComplete="off"
              spellCheck={false}
              placeholder="sk-ant-…"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          </label>
          <Button type="submit" disabled={!draft.trim()}>
            Save key
          </Button>
        </form>
      )}
    </Card>
  )
}
