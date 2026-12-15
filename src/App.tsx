import { useEffect } from 'react'
import { Shell } from './app/Shell'
import { levelFor } from './core/levels'
import { touchSession } from './core/leitner'
import { uptime } from './core/streak'
import { LevelUp } from './fx/LevelUp'
import { XpFloats } from './fx/XpFloats'
import { DuckBuddy } from './fx/DuckBuddy'
import { SoundFx } from './fx/SoundFx'
import { Settings } from './screens/Settings'
import { QuestToaster } from './screens/home/QuestPanel'
import { StickerWatcher } from './screens/stickers/StickerWatcher'
import { Stickers } from './screens/stickers/Stickers'
import { useRoute } from './app/router'
import { NotFound } from './screens/NotFound'
import { Placeholder } from './screens/Placeholder'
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

const SCREENS = {
  home: {
    title: 'Ship your brain to prod',
    body: 'Learn each module, prove it with unit tests, then take on the mock exam boss fight.',
    release: 'v0.8.0',
    mood: 'cool',
  },
  learn: {
    title: 'Read the docs',
    body: 'Short lessons for every module: concept, worked example, shortcut and the trap.',
    release: 'v0.2.0',
    mood: 'idle',
  },
  test: {
    title: 'Unit tests',
    body: '10-question runs for each module. Score 80% to turn the build green.',
    release: 'v0.3.0',
    mood: 'happy',
  },
  deploy: {
    title: 'Deploy to prod',
    body: 'The full mock exam: 100 questions in 120 minutes against The Proctor.',
    release: 'v0.6.0',
    mood: 'sweat',
  },
  bugs: {
    title: 'Bug backlog',
    body: 'Every mistake becomes a bug. Squash them for bounty XP.',
    release: 'v0.5.0',
    mood: 'dead',
  },
  stickers: {
    title: 'Sticker board',
    body: 'Achievements you collect on your laptop lid.',
    release: 'v0.7.0',
    mood: 'star',
  },
  settings: {
    title: 'Settings',
    body: 'Exam date, theme, sound and your data.',
    release: 'v0.8.0',
    mood: 'idle',
  },
} as const

function Root() {
  const route = useRoute()
  const xp = useStore((s) => s.xp)
  const bestMock = useStore((s) => s.bestMock)
  const days = useStore((s) => uptime(s))
  const theme = useStore((s) => s.settings.theme)
  const toast = useToast()
  useEffect(() => applyTheme(theme), [theme])
  useEffect(() => store.set((s) => touchSession(s)), [])
  useEffect(() => {
    if (store.recovered)
      toast({ text: 'Saved data was unreadable, so it was backed up and reset.', ms: 6000 })
  }, [toast])
  return (
    <Shell route={route} level={levelFor(xp, bestMock)} uptime={days}>
      {route.name === 'not-found' ? (
        <NotFound />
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
        <Settings />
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
        <Placeholder {...SCREENS[route.name]} />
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
      <QuestToaster />
      <StickerWatcher />
    </ToastProvider>
  )
}
