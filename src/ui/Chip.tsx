import type { HTMLAttributes } from 'react'

export type ChipTone = 'default' | 'xp' | 'pass' | 'fail' | 'learn' | 'review'

export function Chip({
  tone = 'default',
  className = '',
  ...rest
}: HTMLAttributes<HTMLSpanElement> & { tone?: ChipTone }) {
  return (
    <span
      className={['chip', tone !== 'default' && `chip--${tone}`, className]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    />
  )
}
