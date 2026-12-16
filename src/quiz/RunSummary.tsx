import type { ReactNode } from 'react'
import { questionById } from '../content'
import { Duck } from '../pixel/Duck'
import { Card } from '../ui'
import { useScrollTop } from '../lib/useScrollTop'
import { runResult, type Run } from './engine'

const LETTERS = 'ABCD'
const secs = (ms = 0) => `${(ms / 1000).toFixed(1)}s`

/** Test-runner style output for a finished run. */
export function RunSummary({
  run,
  title,
  actions,
  extra,
}: {
  run: Run
  title: string
  actions: ReactNode
  extra?: ReactNode
}) {
  useScrollTop(run)
  const r = runResult(run)
  const pct = Math.round(r.accuracy * 100)
  const green = pct >= 80
  const misses = run.items.filter((x) => x.picked !== null && !x.correct)
  return (
    <div className="summary">
      <Card tone="lg" className="summary__hero" data-green={green}>
        <Duck mood={green ? 'cool' : pct >= 50 ? 'sweat' : 'dead'} size={88} />
        <div>
          <h1>{green ? 'Build passing' : pct >= 50 ? 'Build flaky' : 'Build failing'}</h1>
          <p className="summary__score">
            {r.right} passed · {r.wrong} failed · {pct}% · {secs(r.ms)}
          </p>
        </div>
      </Card>
      {extra}
      <pre className="term" aria-label="Test output">
        <span className="term__dim">$ npm test -- {title}</span>
        {'\n\n'}
        {run.items.map((x, i) => {
          const q = questionById(x.qid)
          const ok = x.correct
          return (
            <span key={x.qid} className={ok ? 'term__ok' : 'term__bad'}>
              {ok ? ' ✓ PASS ' : ' ✗ FAIL '}
              <span className="term__dim">
                #{String(i + 1).padStart(2, '0')} {secs(x.ms).padStart(6)}{' '}
              </span>
              {truncate(q?.q ?? x.qid, 64)}
              {'\n'}
            </span>
          )
        })}
        {'\n'}
        <span className={green ? 'term__ok' : 'term__bad'}>
          Tests: {r.wrong} failed, {r.right} passed, {r.total} total
        </span>
        {'\n'}
        <span className="term__dim">
          Time: {secs(r.ms)} · avg {secs(r.total ? r.ms / r.total : 0)} per question
        </span>
      </pre>
      {misses.length > 0 && (
        <section aria-labelledby="review-h">
          <h2 id="review-h" className="summary__h">
            Review these
          </h2>
          <div className="misses">
            {misses.map((x) => {
              const q = questionById(x.qid)
              if (!q) return null
              const you = x.picked !== null && x.picked >= 0 ? q.options[x.picked] : 'skipped'
              return (
                <Card key={x.qid} tone="flat" className="miss">
                  <p className="miss__q">{q.q}</p>
                  <p>
                    <span className="chip chip--fail">you: {you}</span>{' '}
                    <span className="chip chip--pass">
                      answer {LETTERS[x.order.indexOf(q.answer)]}: {q.options[q.answer]}
                    </span>
                  </p>
                  <p className="miss__why">{q.explain}</p>
                </Card>
              )
            })}
          </div>
        </section>
      )}
      <div className="row row--start">{actions}</div>
    </div>
  )
}

function truncate(s: string, n: number) {
  return s.length > n ? s.slice(0, n - 1) + '…' : s
}
