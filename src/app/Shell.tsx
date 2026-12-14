import type { ReactNode } from 'react'
import { Duck } from '../pixel/Duck'
import { Sprite } from '../pixel/Sprite'
import { ICON_PALETTE, NAV_ICONS } from '../pixel/icons'
import { ProgressBar } from '../ui'
import { href, type Route, type RouteName } from './router'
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

export interface LevelInfo {
  version: string
  title: string
  xp: number
  next: number
  base: number
}

export function Shell({
  route,
  level,
  children,
}: {
  route: Route
  level: LevelInfo
  children: ReactNode
}) {
  return (
    <div className="shell">
      <header className="topbar">
        <a className="brand" href={href('home')} aria-label="GAT home">
          <Duck size={36} />
          <span>GAT</span>
        </a>
        <div className="level">
          <span className="level__ver">v{level.version}</span>
          <ProgressBar
            value={level.xp - level.base}
            max={level.next - level.base}
            label="XP to next level"
            small
          />
          <span className="level__title">
            {level.title} · {level.xp.toLocaleString()} XP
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
      <main className="main" id="main">
        {children}
      </main>
    </div>
  )
}
