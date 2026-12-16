import { examOf } from '../core/exam'
import { useStore } from '../core/store'
import type { MouseEvent, ReactNode } from 'react'
import { Duck } from '../pixel/Duck'
import { Sprite } from '../pixel/Sprite'
import { ICON_PALETTE, NAV_ICONS } from '../pixel/icons'
import { ProgressBar } from '../ui'
import { href, type Route, type RouteName } from './router'
import { SprintChip } from '../fx/SprintTimer'
import './shell.css'

const NAV: { name: RouteName; label: string }[] = [
  { name: 'home', label: 'Home' },
  { name: 'learn', label: 'Learn' },
  { name: 'test', label: 'Tests' },
  { name: 'deploy', label: 'Deploy' },
  { name: 'bugs', label: 'Bugs' },
  { name: 'stickers', label: 'Stickers' },
  { name: 'settings', label: 'Settings' },
]

import type { Level } from '../core/levels'

/** The app routes by hash, so the skip link moves focus instead of navigating. */
function skipToMain(e: MouseEvent) {
  e.preventDefault()
  document.getElementById('main')?.focus()
}

export function Shell({
  route,
  level,
  uptime = 0,
  children,
}: {
  route: Route
  level: Level
  /** Daily streak in days. */
  uptime?: number
  children: ReactNode
}) {
  const exam = useStore((s) => examOf(s).short)
  return (
    <div className="shell">
      <a className="skip" href="#main" onClick={skipToMain}>
        Skip to content
      </a>
      <header className="topbar">
        <a className="brand" href={href('home')} aria-label={`${exam} home`}>
          <Duck size={36} />
          <span>{exam}</span>
        </a>
        <span className="topbar__sprint">
          <SprintChip />
        </span>
        <span
          className="uptime"
          data-on={uptime > 0}
          title={uptime ? `${uptime}-day uptime streak` : 'Finish a run today to start your uptime'}
          aria-label={`Uptime streak: ${uptime} days`}
        >
          ▲ {uptime}d
        </span>
        <div
          className="level"
          title={
            level.gated
              ? 'v1.0 is a release gate: score 85+ on a mock exam to ship it'
              : `${Math.max(0, level.next - level.xp).toLocaleString()} XP to the next version`
          }
        >
          <span className="level__ver">v{level.version}</span>
          <ProgressBar
            value={level.xp - level.base}
            max={level.next - level.base}
            label="XP to next level"
            small
          />
          <span className="level__title">
            {level.title} · {level.xp.toLocaleString()} XP
            {level.gated && ' · v1.0 gated: mock 85+'}
          </span>
        </div>
      </header>
      <nav className="sidenav" aria-label="Main">
        {NAV.map((n) => (
          <a
            key={n.name}
            className="navlink"
            href={href(n.name)}
            aria-current={route.name === n.name ? 'page' : undefined}
          >
            <Sprite map={NAV_ICONS[n.name]} palette={ICON_PALETTE} size={22} />
            {n.label}
          </a>
        ))}
      </nav>
      <main className="main" id="main" tabIndex={-1}>
        {children}
      </main>
    </div>
  )
}
