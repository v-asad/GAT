import { useState, type ReactNode } from 'react'
import { sectionTitle } from '../content/types'
import { examOf, weightsFor, type ExamProfile } from '../core/exam'
import { defaultState, type Settings as S } from '../core/state'
import { exportState, importState } from '../core/storage'
import { store, useStore } from '../core/store'
import { play } from '../fx/sound'
import type { Theme } from '../lib/theme'
import { Button, Card, Modal, useToast } from '../ui'
import { ExamPicker } from './ExamPicker'
import './settings.css'

const setSettings = (patch: Partial<S>) =>
  store.set((s) => ({ ...s, settings: { ...s.settings, ...patch } }))

/** Download a text file without a server. */
function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function Settings({ extra }: { extra?: ReactNode }) {
  const st = useStore((s) => s.settings)
  const toast = useToast()
  const exam = useStore(examOf)
  const [resetting, setResetting] = useState(false)
  return (
    <div className="settings">
      <header className="screen-head">
        <h1>Settings</h1>
        <p>Everything is stored in this browser only. Export a backup before you switch devices.</p>
      </header>

      <Card className="set">
        <h2>Exam</h2>
        <label className="field">
          <span>Exam date</span>
          <input
            type="date"
            value={st.examDate ?? ''}
            onChange={(e) => setSettings({ examDate: e.target.value || null })}
          />
        </label>
        <ExamPicker />
        <Weights key={exam.id} exam={exam} />
      </Card>

      <Card className="set">
        <h2>Look and sound</h2>
        <label className="field">
          <span>Theme</span>
          <select
            value={st.theme}
            onChange={(e) => setSettings({ theme: e.target.value as Theme })}
          >
            <option value="system">Match system</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
        <label className="toggle">
          <input
            type="checkbox"
            checked={st.sound}
            onChange={(e) => {
              setSettings({ sound: e.target.checked })
              if (e.target.checked) play('coin')
            }}
          />
          <span>Chiptune sound effects</span>
        </label>
        <p className="set__help">
          Generated in the browser, no audio files. Off by default. Follows your device&apos;s
          silent switch where the browser supports it.
        </p>
      </Card>

      {extra}

      <Card className="set">
        <h2>Your data</h2>
        <div className="row row--start">
          <Button
            variant="secondary"
            onClick={() =>
              download(
                `gat-backup-${new Date().toISOString().slice(0, 10)}.json`,
                exportState(store.get()),
              )
            }
          >
            Export JSON
          </Button>
          <label className="btn btn--secondary">
            Import JSON
            <input
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={async (e) => {
                const f = e.target.files?.[0]
                e.target.value = ''
                if (!f) return
                try {
                  store.replace(importState(await f.text()))
                  toast({ text: 'Backup imported.' })
                } catch (err) {
                  toast({ text: (err as Error).message, ms: 5000 })
                }
              }}
            />
          </label>
          <Button variant="danger" onClick={() => setResetting(true)}>
            Reset everything
          </Button>
        </div>
      </Card>

      <Modal open={resetting} title="Reset all progress?" onClose={() => setResetting(false)}>
        <p>
          This deletes your XP, lessons, bugs, mocks, stickers and settings from this browser. It
          cannot be undone. Export a backup first if you might want it back.
        </p>
        <div className="row">
          <Button variant="secondary" onClick={() => setResetting(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              store.replace(defaultState())
              setResetting(false)
              toast({ text: 'Fresh install. Everything was reset.' })
            }}
          >
            Yes, reset
          </Button>
        </div>
      </Modal>
    </div>
  )
}

/** Edits the questions per section. Each exam keeps its own saved numbers. */
function Weights({ exam }: { exam: ExamProfile }) {
  const toast = useToast()
  const [weights, setWeights] = useState(() => weightsFor(store.get().settings, exam.id))
  const sum = exam.order.reduce((t, x) => t + (weights[x] ?? 0), 0)
  // GAT's paper has 100 questions, so its counts read as percentages
  const unit = exam.total === 100 ? '%' : ''
  return (
    <fieldset className="weights">
      <legend>
        {unit ? 'Section weights for mocks (%)' : `Questions per section (out of ${exam.total})`}
      </legend>
      {exam.order.map((sec) => (
        <label key={sec} className="field field--inline">
          <span>{sectionTitle(sec)}</span>
          <input
            type="number"
            min={0}
            max={exam.total}
            step={5}
            value={weights[sec] ?? 0}
            onChange={(e) => setWeights({ ...weights, [sec]: Number(e.target.value) || 0 })}
          />
        </label>
      ))}
      <p className="set__help" data-bad={sum !== exam.total} role="status">
        Total {sum}
        {unit}
        {sum !== exam.total && ` — must add up to ${exam.total}`}
      </p>
      <Button
        size="sm"
        disabled={sum !== exam.total}
        onClick={() => {
          setSettings(
            exam.id === 'gat'
              ? { sections: weights }
              : { examSections: { ...store.get().settings.examSections, [exam.id]: weights } },
          )
          toast({ text: 'Section weights saved.' })
        }}
      >
        Save weights
      </Button>
    </fieldset>
  )
}
