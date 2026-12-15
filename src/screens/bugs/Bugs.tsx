import { href } from '../../app/router'
import { MODULES, questionById } from '../../content'
import { openBugs } from '../../core/bugs'
import { dueBugs, dueLabel, BOXES } from '../../core/leitner'
import { useStore } from '../../core/store'
import { Duck } from '../../pixel/Duck'
import { Card, Chip } from '../../ui'
import { useNow } from '../../lib/useNow'
import './bugs.css'

/** The bug backlog: open bugs by module, with due times and a one-tap squash run. */
export function Bugs() {
  const state = useStore((s) => s)
  const now = useNow()
  const open = openBugs(state)
  const due = dueBugs(state, now)
  const squashed = Object.values(state.bugs).length - open.length
  return (
    <div>
      <header className="screen-head">
        <h1>Bug backlog</h1>
        <p>Every miss is a bug. Two clean answers in a row squash it for a 25 XP bounty.</p>
      </header>
      <Card tone="lg" className="bugs__hero">
        <Duck mood={open.length ? (due.length ? 'sweat' : 'idle') : 'cool'} size={72} />
        <div className="bugs__stats">
          <span>
            <b>{open.length}</b> open
          </span>
          <span>
            <b>{due.length}</b> due now
          </span>
          <span>
            <b>{squashed}</b> squashed
          </span>
        </div>
        {open.length > 0 ? (
          <a className="btn btn--danger" href={href('bugs', 'squash')}>
            Squash run{due.length ? ` (${Math.min(due.length, 10)} due)` : ''}
          </a>
        ) : (
          <p className="bugs__zero">Zero open bugs. Ship it.</p>
        )}
      </Card>
      {MODULES.map((m) => {
        const bugs = open.filter((b) => b.module === m.id).sort((a, b) => a.due - b.due)
        if (!bugs.length) return null
        return (
          <section key={m.id} className="bugs__mod" aria-labelledby={`bug-${m.id}`}>
            <h2 id={`bug-${m.id}`}>
              {m.title} <Chip tone="fail">{bugs.length}</Chip>
            </h2>
            <ul className="buglist">
              {bugs.map((b) => {
                const q = questionById(b.qid)
                const label = dueLabel(b, now, state.session)
                return (
                  <li key={b.qid} className="bug" data-due={label === 'due now'}>
                    <span className="bug__id">#{b.qid}</span>
                    <span className="bug__q">{q?.q ?? 'Question removed'}</span>
                    <span className="bug__meta">
                      <Chip tone={label === 'due now' ? 'fail' : 'default'}>{label}</Chip>
                      <Chip>box: {BOXES[b.box].label}</Chip>
                      <Chip>
                        missed {b.misses}× · {b.clean}/2 clean
                      </Chip>
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
