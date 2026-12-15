import { href } from '../../app/router'
import { moduleById, questionById } from '../../content'
import type { MockResult } from '../../core/mock'
import { postmortem } from '../../core/postmortem'
import { Card, Chip, ProgressBar } from '../../ui'
import { TimeChart } from './TimeChart'

const SECTION = { verbal: 'Verbal', quant: 'Quantitative', analytical: 'Analytical' } as const
const s = (ms: number) => `${Math.round(ms / 1000)}s`

/** What went wrong in a mock and what to do next. */
export function Postmortem({ result: r }: { result: MockResult }) {
  const pm = postmortem(r)
  const misses = r.items.filter((x) => !x.correct)
  return (
    <div className="pm">
      <h2 className="pm__h">Postmortem</h2>
      <div className="pm__grid">
        <Card className="pm__card">
          <h3>Sections</h3>
          {(Object.keys(r.sections) as (keyof typeof SECTION)[]).map((sec) => {
            const v = r.sections[sec]!
            const pct = Math.round((v.right / v.total) * 100)
            return (
              <div key={sec} className="pm__sec">
                <span>
                  {SECTION[sec]} <b>{pct}%</b> · {v.right}/{v.total}
                </span>
                <ProgressBar
                  value={v.right}
                  max={v.total}
                  label={`${SECTION[sec]} score`}
                  color={pct >= 80 ? 'var(--pass)' : pct >= 50 ? 'var(--xp)' : 'var(--fail)'}
                  small
                />
              </div>
            )
          })}
        </Card>
        <Card className="pm__card">
          <h3>Numbers</h3>
          <dl className="pm__stats">
            <dt>Time used</dt>
            <dd>
              {Math.round(r.used / 60_000)} min{r.auto ? ' (auto-submitted)' : ''}
            </dd>
            <dt>Avg per question</dt>
            <dd>{s(pm.avgMs)}</dd>
            <dt>Flagged guesses</dt>
            <dd>
              {pm.flagged.total
                ? `${pm.flagged.right}/${pm.flagged.total} right (${Math.round((pm.flagged.right / pm.flagged.total) * 100)}%)`
                : 'none flagged'}
            </dd>
            <dt>Blank</dt>
            <dd>{r.items.filter((x) => x.picked === null).length}</dd>
          </dl>
        </Card>
      </div>

      <Card className="pm__card">
        <h3>Time per question</h3>
        <TimeChart items={r.items} avgMs={pm.avgMs} />
      </Card>

      <div className="pm__grid">
        <Card className="pm__card">
          <h3>Slowest 10</h3>
          <ol className="pm__slow">
            {pm.slowest.map((x) => (
              <li key={x.qid}>
                <span className={x.correct ? 'ok' : 'bad'}>{x.correct ? '✓' : '✗'}</span>{' '}
                <b>{s(x.ms)}</b> {questionById(x.qid)?.q.slice(0, 70)}
              </li>
            ))}
          </ol>
        </Card>
        <Card className="pm__card">
          <h3>Fix next</h3>
          {pm.weak.length ? (
            <ul className="pm__next">
              {pm.weak.slice(0, 4).map((w) => (
                <li key={w.module}>
                  <span>
                    {moduleById(w.module)?.title ?? w.module}{' '}
                    <Chip tone="fail">
                      {w.misses}/{w.total} missed
                    </Chip>
                  </span>
                  <a className="btn btn--sm" href={href('test', w.module)}>
                    Unit tests
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p>Nothing missed. Flawless deploy.</p>
          )}
        </Card>
      </div>

      {misses.length > 0 && (
        <details className="pm__misses">
          <summary>Every miss with its explanation ({misses.length})</summary>
          {misses.map((x) => {
            const q = questionById(x.qid)
            if (!q) return null
            return (
              <div key={x.qid} className="miss card card--flat">
                {q.passage && <p className="miss__why">{q.passage}</p>}
                <p className="miss__q">{q.q}</p>
                <p>
                  <span className="chip chip--fail">
                    you: {x.picked === null ? 'blank' : q.options[x.picked]}
                  </span>{' '}
                  <span className="chip chip--pass">
                    answer: {q.options[q.answer]}
                  </span>
                </p>
                <p className="miss__why">{q.explain}</p>
              </div>
            )
          })}
        </details>
      )}
    </div>
  )
}
