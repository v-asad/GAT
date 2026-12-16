import { href } from '../../app/router'
import { modulesIn } from '../../content'
import { SECTIONS } from '../../content/types'
import { moduleStatus, STATUS_LABEL, STATUS_TONE, testsUnlocked } from '../../core/progress'
import { examOf } from '../../core/exam'
import { useStore } from '../../core/store'
import { greenModules, INTEGRATION_MIN_GREEN } from '../../core/integration'
import { Chip } from '../../ui'
import '../learn/learn.css'
import './test.css'
import { QuestPanel } from '../home/QuestPanel'
import { AiLab } from '../../ai/AiLab'
import '../settings.css'

/** Lists every module's unit-test suite and whether it is unlocked. */
export function TestHub() {
  const state = useStore((s) => s)
  return (
    <div>
      <header className="screen-head">
        <h1>Unit tests</h1>
        <p>10-question runs per module. Score 80% to turn the build green.</p>
      </header>
      <div className="hub__quests">
        <QuestPanel />
      </div>
      <IntegrationCard green={greenModules(state).length} />
      <AiLab />
      {SECTIONS.filter((sec) => examOf(state).order.includes(sec.id)).map((sec) => {
        const mods = modulesIn(sec.id)
        if (!mods.length) return null
        return (
          <section key={sec.id} className="map__section" aria-labelledby={`t-${sec.id}`}>
            <h2 id={`t-${sec.id}`} className="suite__h">
              {sec.title}
            </h2>
            <ul className="suites">
              {mods.map((m) => {
                const st = moduleStatus(state, m.id)
                const open = testsUnlocked(state, m.id)
                return (
                  <li key={m.id} className="suite" data-locked={!open}>
                    <span className="suite__name">{m.title}</span>
                    <Chip tone={STATUS_TONE[st]}>{STATUS_LABEL[st]}</Chip>
                    {open ? (
                      <a className="btn btn--sm btn--pass" href={href('test', m.id)}>
                        Run
                      </a>
                    ) : (
                      <a className="btn btn--sm btn--secondary" href={href('learn', m.id)}>
                        🔒 Read lesson first
                      </a>
                    )}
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

function IntegrationCard({ green }: { green: number }) {
  const open = green >= INTEGRATION_MIN_GREEN
  return (
    <div className="suite suite--int" data-locked={!open}>
      <span className="suite__name">
        Integration tests
        <small>
          {open
            ? `15 mixed questions across your ${green} passing modules`
            : `Unlocks at ${INTEGRATION_MIN_GREEN} passing modules (${green}/${INTEGRATION_MIN_GREEN})`}
        </small>
      </span>
      {open ? (
        <a className="btn btn--sm btn--xp" href={href('test', 'integration')}>
          Run mixed
        </a>
      ) : (
        <Chip>🔒 locked</Chip>
      )}
    </div>
  )
}
