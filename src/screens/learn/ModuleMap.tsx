import { modulesIn } from '../../content'
import { SECTIONS } from '../../content/types'
import { href } from '../../app/router'
import {
  lessonDone,
  lessonProgress,
  moduleAccuracy,
  moduleStatus,
  STATUS_LABEL,
  STATUS_TONE,
} from '../../core/progress'
import { examOf } from '../../core/exam'
import { useStore } from '../../core/store'
import { Card, Chip, ProgressBar } from '../../ui'
import './learn.css'

export function ModuleMap() {
  const state = useStore((s) => s)
  return (
    <div className="map">
      <header className="screen-head">
        <h1>Read the docs</h1>
        <p>
          Every module has a short lesson. Finish it to unlock that module&apos;s unit tests, then
          turn the build green.
        </p>
      </header>
      {SECTIONS.filter((sec) => examOf(state).order.includes(sec.id)).map((sec) => {
        const mods = modulesIn(sec.id)
        if (!mods.length) return null
        const done = mods.filter((m) => lessonDone(state, m.id)).length
        return (
          <section key={sec.id} className="map__section" aria-labelledby={`sec-${sec.id}`}>
            <div className="map__sechead">
              <h2 id={`sec-${sec.id}`}>{sec.title}</h2>
              <Chip>
                {done}/{mods.length} read
              </Chip>
            </div>
            <div className="map__grid">
              {mods.map((m) => {
                const st = moduleStatus(state, m.id)
                const read = lessonDone(state, m.id)
                return (
                  <Card key={m.id} className="mod" data-status={st}>
                    <div className="mod__top">
                      <h3>{m.title}</h3>
                      <Chip tone={STATUS_TONE[st]}>{STATUS_LABEL[st]}</Chip>
                    </div>
                    <p className="mod__blurb">{m.blurb}</p>
                    <Accuracy value={moduleAccuracy(state, m.id)} />
                    <ProgressBar
                      value={Math.round(lessonProgress(state, m) * 100)}
                      max={100}
                      label={`${m.title} lesson progress`}
                      color="var(--learn)"
                      small
                    />
                    <div className="mod__actions">
                      <a className="btn btn--sm" href={href('learn', m.id)}>
                        {st === 'new' ? 'Read the docs' : st === 'reading' ? 'Continue' : 'Re-read'}
                      </a>
                      {read ? (
                        <a className="btn btn--sm btn--pass" href={href('test', m.id)}>
                          Run tests
                        </a>
                      ) : (
                        <span className="mod__lock">Tests unlock when you finish the lesson</span>
                      )}
                    </div>
                  </Card>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}

function Accuracy({ value }: { value: number | null }) {
  if (value === null) return null
  return <span className="mod__acc">accuracy {Math.round(value * 100)}%</span>
}
