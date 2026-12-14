import type { HTMLAttributes } from 'react'

interface Props extends HTMLAttributes<HTMLDivElement> {
  tone?: 'default' | 'flat' | 'lg'
}

export function Card({ tone = 'default', className = '', ...rest }: Props) {
  return (
    <div
      className={['card', tone !== 'default' && `card--${tone}`, className]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    />
  )
}
