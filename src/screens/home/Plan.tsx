import { href } from '../../app/router'
import { moduleById } from '../../content'
import { blockDone, buildPlan, MORNING_ROUTINE, type Block } from '../../core/plan'
import { store, useStore } from '../../core/store'
import { Card, Chip } from '../../ui'

function blockLink(b: Block): { text: string; to: string } {
  const t = b.module ? (moduleById(b.module)?.title ?? b.module) : ''
  switch (b.kind) {
    case 'lesson':
      return { text: `Read the docs: ${t}`, to: href('learn', b.module!) }
    case 'test':
      return { text: `Unit tests: ${t}`, to: href('test', b.module!) }
    case 'integration':
      return { text: 'Integration tests (mixed)', to: href('test', 'integration') }
    case 'squash':
      return { text: 'Squash run (bug backlog)', to: href('bugs', 'squash') }
    case 'canary':
      return { text: 'Canary mock (50 questions)', to: href('deploy') }
    case 'full':
      return { text: 'Full mock (100 questions)', to: href('deploy') }
  }
}

/** The study plan from today to the exam, with blocks that tick themselves off. */
export function Plan({ compact = false }: { compact?: boolean }) {
  const state = useStore((s) => s)
  const days = buildPlan(state)
  const shown = compact ? days.slice(0, 1) : days
  return (
    <div className="plan">
      {shown.map((d) => {
        const done = d.blocks.filter((b) => blockDone(state, d.date, b)).length
        return (
          <Card key={d.date} className="plan__day">
            <h3>
              {d.label} <small>{d.date}</small>{' '}
              <Chip tone={done === d.blocks.length ? 'pass' : 'default'}>
                {done}/{d.blocks.length}
              </Chip>
            </h3>
            <ul>
              {d.blocks.map((b) => {
                const ok = blockDone(state, d.date, b)
                const l = blockLink(b)
                return (
                  <li key={b.id} data-done={ok}>
                    <input
                      type="checkbox"
                      checked={ok}
                      aria-label={`Mark done: ${l.text}`}
                      onChange={(e) =>
                        store.set((s) => ({
                          ...s,
                          planTicks: { ...s.planTicks, [b.id]: e.target.checked },
                        }))
                      }
                    />
                    <a href={l.to}>{l.text}</a>
                    <span className="plan__min">{b.minutes}m</span>
                  </li>
                )
              })}
            </ul>
          </Card>
        )
      })}
      {!compact && (
        <Card className="plan__day plan__morning">
          <h3>Exam morning</h3>
          <ol>
            {MORNING_ROUTINE.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ol>
        </Card>
      )}
    </div>
  )
}
