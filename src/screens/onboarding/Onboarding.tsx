import { useState } from 'react'
import { applyDiagnostic, buildDiagnostic, DIAGNOSTIC_SIZE } from '../../core/diagnostic'
import { answerReward } from '../../core/rewards'
import { store, useStore } from '../../core/store'
import { Duck } from '../../pixel/Duck'
import type { DuckMood } from '../../pixel/duck-data'
import { startRun, runResult, type Run } from '../../quiz/engine'
import { RunScreen } from '../../quiz/RunScreen'
import { Button, Card } from '../../ui'
import './onboarding.css'

type Step = 'hello' | 'exam' | 'diag-intro' | 'diag' | 'done'

function Guide({ mood, children }: { mood: DuckMood; children: React.ReactNode }) {
  return (
    <div className="guide">
      <Duck mood={mood} size={88} />
      <div className="guide__bubble">{children}</div>
    </div>
  )
}

const finish = () => store.set((s) => ({ ...s, onboarded: true }))

/** First-run setup: exam date and type, then an optional untimed diagnostic. */
export function Onboarding() {
  const settings = useStore((s) => s.settings)
  const [step, setStep] = useState<Step>('hello')
  const [diag, setDiag] = useState<Run | null>(null)
  const [result, setResult] = useState<{ right: number; total: number } | null>(null)

  const skip = (
    <button type="button" className="linkish onb__skip" onClick={finish}>
      Skip setup
    </button>
  )

  if (step === 'diag' && diag)
    return (
      <div className="onb">
        <RunScreen
          title="Diagnostic · untimed"
          initial={diag}
          onAnswer={(q, correct, ms, hinted) =>
            store.replace(answerReward(store.get(), q, correct, ms, Date.now(), hinted).state)
          }
          onFinish={(r) => {
            const res = runResult(r)
            setResult({ right: res.right, total: res.total })
            store.replace({ ...applyDiagnostic(store.get(), r), onboarded: false })
            setStep('done')
          }}
          onQuit={(r) => {
            store.replace(applyDiagnostic(store.get(), r))
          }}
        />
      </div>
    )

  return (
    <div className="onb">
      <Card tone="lg" className="onb__card">
        {step === 'hello' && (
          <>
            <Guide mood="happy">
              <p>
                <b>Quack! I&apos;m your rubber duck.</b> We&apos;ll ship your brain to prod in three
                phases: read the docs, pass the unit tests, then deploy (the mock exam).
              </p>
              <p>Two quick questions and we&apos;re off.</p>
            </Guide>
            <div className="row">
              {skip}
              <Button onClick={() => setStep('exam')}>Let&apos;s go →</Button>
            </div>
          </>
        )}
        {step === 'exam' && (
          <>
            <Guide mood="idle">
              <p>When is your exam, and which GAT are you taking? I&apos;ll plan around it.</p>
            </Guide>
            <label className="field">
              <span>Exam date</span>
              <input
                type="date"
                value={settings.examDate ?? ''}
                onChange={(e) =>
                  store.set((s) => ({
                    ...s,
                    settings: { ...s.settings, examDate: e.target.value || null },
                  }))
                }
              />
            </label>
            <label className="field">
              <span>GAT type</span>
              <select
                value={settings.gatType}
                onChange={(e) =>
                  store.set((s) => ({
                    ...s,
                    settings: { ...s.settings, gatType: e.target.value as 'A' | 'B' | 'C' },
                  }))
                }
              >
                <option value="A">GAT-A (engineering, IT, computing)</option>
                <option value="B">GAT-B (management, social sciences)</option>
                <option value="C">GAT-C (business, economics)</option>
              </select>
            </label>
            <div className="row">
              {skip}
              <Button onClick={() => setStep('diag-intro')}>Next →</Button>
            </div>
          </>
        )}
        {step === 'diag-intro' && (
          <>
            <Guide mood="cool">
              <p>
                Want a <b>{DIAGNOSTIC_SIZE}-question diagnostic</b>? It&apos;s untimed and covers
                every module, so I can start each one at the right difficulty.
              </p>
              <p>Misses become bugs you can squash later. No pressure.</p>
            </Guide>
            <div className="row">
              <Button variant="secondary" onClick={finish}>
                Skip diagnostic
              </Button>
              <Button
                onClick={() => {
                  setDiag(
                    startRun('diagnostic', buildDiagnostic(store.get()), {
                      shuffleQuestions: false,
                    }),
                  )
                  setStep('diag')
                }}
              >
                Start diagnostic
              </Button>
            </div>
          </>
        )}
        {step === 'done' && result && (
          <>
            <Guide mood="star">
              <p>
                <b>
                  {result.right}/{result.total}
                </b>{' '}
                on the diagnostic. I&apos;ve set a starting difficulty for every module.
              </p>
              <p>Head to Home for today&apos;s queue.</p>
            </Guide>
            <div className="row">
              <Button onClick={finish}>Open Home</Button>
            </div>
          </>
        )}
      </Card>
    </div>
  )
}
