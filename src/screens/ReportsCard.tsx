import { questionById } from '../content'
import { restoreQuestion } from '../core/report'
import { store, useStore } from '../core/store'
import { Button, Card } from '../ui'

/** Reported questions, with a way to restore them. */
export function ReportsCard() {
  const reported = useStore((s) => s.reported)
  const aiBank = useStore((s) => s.aiBank)
  const ids = Object.keys(reported).sort((a, b) => reported[b] - reported[a])
  return (
    <Card className="set" aria-labelledby="rep-h">
      <h2 id="rep-h">Reported questions ({ids.length})</h2>
      {ids.length === 0 ? (
        <p className="set__help">
          Nothing reported. Use ⚑ Report during a run if a question looks wrong.
        </p>
      ) : (
        <ul className="reports">
          {ids.map((id) => {
            const q = questionById(id) ?? aiBank.find((x) => x.id === id)
            return (
              <li key={id}>
                <span>
                  <code>#{id}</code> {q?.q ?? 'Unknown question'}
                </span>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => store.set((s) => restoreQuestion(s, id))}
                >
                  Restore
                </Button>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
