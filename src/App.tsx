import { Shell, type LevelInfo } from './app/Shell'
import { useRoute } from './app/router'
import { NotFound } from './screens/NotFound'
import { Placeholder } from './screens/Placeholder'
import { ToastProvider } from './ui'

// Static until the XP engine lands (v0.4.0).
const LEVEL: LevelInfo = { version: '0.1', title: 'Intern', xp: 0, base: 0, next: 300 }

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

export default function App() {
  const route = useRoute()
  return (
    <ToastProvider>
      <Shell route={route} level={LEVEL}>
        {route.name === 'not-found' ? <NotFound /> : <Placeholder {...SCREENS[route.name]} />}
      </Shell>
    </ToastProvider>
  )
}
