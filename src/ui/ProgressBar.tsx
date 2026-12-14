import type { CSSProperties } from 'react'

interface Props {
  value: number
  max: number
  /** Accessible name, e.g. "XP to next level". */
  label: string
  /** Text drawn inside the bar. */
  text?: string
  color?: string
  small?: boolean
}

export function ProgressBar({ value, max, label, text, color = 'var(--xp)', small }: Props) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0
  return (
    <div
      className={small ? 'bar bar--sm' : 'bar'}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      style={{ '--fill': color } as CSSProperties}
    >
      <div className="bar__fill" data-empty={pct === 0} style={{ width: `${pct}%` }} />
      {text && !small && <span className="bar__label">{text}</span>}
    </div>
  )
}
