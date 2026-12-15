import { useState, type ReactNode } from 'react'
import { navigate, type RouteName } from '../../app/router'
import type { Question } from '../../content/types'
import { recordRun } from '../../core/answers'
import { answerReward, breakCombo, payOnce, statusReward } from '../../core/rewards'
import { store, useStore } from '../../core/store'
import { moduleById } from '../../content'
import { ComboMeter } from '../../quiz/ComboMeter'
import { startRun, runResult, type Run, type RunKind } from '../../quiz/engine'
import { RunScreen } from '../../quiz/RunScreen'
import { RunSummary } from '../../quiz/RunSummary'
import { useToast } from '../../ui'
import { duckBus } from '../../fx/bus'
import { reportQuestion } from '../../core/report'

interface Props {
  kind: RunKind
  title: string
  /** Builds the question list when the run starts (and again on retry). */
  build: () => Question[]
  /** Module id for unit tests: enables build-status rewards. */
  module?: string
  /** Where "quit" goes. */
  back: RouteName
  /** Summary buttons; receives a retry callback. */
  actions: (retry: () => void) => ReactNode
  /** Extra content on the summary, e.g. a module mix. */
  extra?: (run: Run) => ReactNode
}

/** Shared flow for practice runs: play, pay XP, file bugs, record the run, show the summary. */
export function RunFlow(props: Props) {
  const [attempt, setAttempt] = useState(0)
  return <Flow key={attempt} {...props} retry={() => setAttempt((a) => a + 1)} />
}

function Flow({
  kind,
  title,
  build,
  module,
  back,
  actions,
  extra,
  retry,
}: Props & { retry: () => void }) {
  const combo = useStore((s) => s.combo)
  const toast = useToast()
  const [run] = useState(() => startRun(kind, build(), { module, shuffleQuestions: false }))
  const [finished, setFinished] = useState<Run | null>(null)

  if (!run.items.length)
    return (
      <div className="placeholder card card--lg">
        <h1>Nothing to run</h1>
        <p>There are no questions for this run yet.</p>
      </div>
    )
  if (finished)
    return (
      <RunSummary run={finished} title={title} actions={actions(retry)} extra={extra?.(finished)} />
    )
  return (
    <RunScreen
      title={title}
      initial={run}
      onAnswer={(q, correct, ms, hinted) => {
        const prevCombo = store.get().combo
        const { state, gain } = answerReward(store.get(), q, correct, ms, Date.now(), hinted)
        store.replace(state)
        if (gain.bug?.squashed) duckBus.emit({ type: 'squash' })
        else if (!correct) duckBus.emit({ type: prevCombo >= 3 ? 'combo-break' : 'wrong' })
        else if ([3, 6, 10].includes(state.combo) || (state.combo > 10 && state.combo % 5 === 0))
          duckBus.emit({ type: 'combo', n: state.combo })
        else duckBus.emit({ type: 'correct' })
        if (gain.bug?.filed) toast({ text: 'Bug filed. Squash it in the backlog.', ms: 1800 })
        if (gain.bug?.squashed)
          toast({ text: 'Bug squashed!', xp: gain.bug.bounty ? 25 : undefined, ms: 2500 })
      }}
      onFinish={(r) => {
        const res = runResult(r)
        const before = store.get()
        store.set((s) =>
          recordRun(s, {
            id: r.id,
            kind,
            ...(module ? { module } : {}),
            at: Date.now(),
            total: res.total,
            right: res.right,
            ms: res.ms,
          }),
        )
        if (module) {
          const gain = statusReward(before, store.get(), module)
          if (gain) {
            const key = gain.reason === 'LTS release' ? `lts:${module}` : `green:${module}`
            store.set((s) => payOnce(s, key, gain.xp))
            toast({ text: `${moduleById(module)?.title}: ${gain.reason}`, xp: gain.xp })
          }
        }
        setFinished(r)
      }}
      aside={<ComboMeter combo={combo} />}
      onReport={(q) => {
        const { state, refund } = reportQuestion(store.get(), q.id)
        store.replace(state)
        toast({
          text: 'Reported. Hidden from future runs.',
          xp: refund || undefined,
        })
      }}
      onQuit={() => {
        store.set(breakCombo)
        navigate(back)
      }}
    />
  )
}
