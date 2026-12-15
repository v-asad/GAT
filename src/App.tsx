import { useEffect } from 'react'
import { Shell } from './app/Shell'
import { levelFor } from './core/levels'
import { syncLocalContent } from './content'
import { touchSession } from './core/leitner'
import { uptime } from './core/streak'
import { LevelUp } from './fx/LevelUp'
import { XpFloats } from './fx/XpFloats'
import { DuckBuddy } from './fx/DuckBuddy'
import { SoundFx } from './fx/SoundFx'
import { SprintRecap } from './fx/SprintTimer'
import { UpdatePrompt } from './UpdatePrompt'
import { Settings } from './screens/Settings'
import { AiSettings } from './ai/AiSettings'
import { ReportsCard } from './screens/ReportsCard'
import { Home } from './screens/home/Home'
import { Onboarding } from './screens/onboarding/Onboarding'
import { QuestToaster } from './screens/home/QuestPanel'
import { StickerWatcher } from './screens/stickers/StickerWatcher'
import { Stickers } from './screens/stickers/Stickers'
import { useRoute } from './app/router'
import { NotFound } from './screens/NotFound'
import { ModuleMap } from './screens/learn/ModuleMap'
import { Lesson } from './screens/learn/Lesson'
import { TestHub } from './screens/test/TestHub'
import { TestGate } from './screens/test/TestGate'
import { UnitTest } from './screens/test/UnitTest'
import { Integration } from './screens/test/Integration'
import { Bugs } from './screens/bugs/Bugs'
import { Squash } from './screens/bugs/Squash'
import { Deploy } from './screens/deploy/Deploy'
import { store, useStore } from './core/store'
import { applyTheme } from './lib/theme'
import { ToastProvider, useToast } from './ui'

function Root() {
  const route = useRoute()
  const xp = useStore((s) => s.xp)
  const bestMock = useStore((s) => s.bestMock)
  const days = useStore((s) => uptime(s))
  const onboarded = useStore((s) => s.onboarded)
  const theme = useStore((s) => s.settings.theme)
  const toast = useToast()
  useEffect(() => applyTheme(theme), [theme])
  useEffect(() => store.set((s) => touchSession(s)), [])
  const aiBank = useStore((s) => s.aiBank)
  const reported = useStore((s) => s.reported)
  // keep the content registry in step with locally stored AI questions and reports
  syncLocalContent(aiBank, reported)
  useEffect(() => {
    if (store.recovered)
      toast({ text: 'Saved data was unreadable, so it was backed up and reset.', ms: 6000 })
  }, [toast])
  return (
    <Shell route={route} level={levelFor(xp, bestMock)} uptime={days}>
      {!onboarded ? (
        <Onboarding />
      ) : route.name === 'not-found' ? (
        <NotFound />
      ) : route.name === 'home' ? (
        <Home view={route.params[0]} />
      ) : route.name === 'learn' ? (
        route.params[0] ? (
          <Lesson key={route.params[0]} id={route.params[0]} />
        ) : (
          <ModuleMap />
        )
      ) : route.name === 'test' ? (
        route.params[0] === 'integration' ? (
          <Integration key={route.params.join('/')} />
        ) : route.params[0] ? (
          <TestGate id={route.params[0]}>
            <UnitTest key={route.params[0]} id={route.params[0]} />
          </TestGate>
        ) : (
          <TestHub />
        )
      ) : route.name === 'settings' ? (
        <Settings
          extra={
            <>
              <AiSettings />
              <ReportsCard />
            </>
          }
        />
      ) : route.name === 'stickers' ? (
        <Stickers />
      ) : route.name === 'deploy' ? (
        <Deploy />
      ) : route.name === 'bugs' ? (
        route.params[0] === 'squash' ? (
          <Squash />
        ) : (
          <Bugs />
        )
      ) : (
        <NotFound />
      )}
    </Shell>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <Root />
      <XpFloats />
      <LevelUp />
      <DuckBuddy />
      <SoundFx />
      <SprintRecap />
      <UpdatePrompt />
      <QuestToaster />
      <StickerWatcher />
    </ToastProvider>
  )
}
