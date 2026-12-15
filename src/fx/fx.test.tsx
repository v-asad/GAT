import { act, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { store } from '../core/store'
import { LevelUp } from './LevelUp'
import { XpFloats } from './XpFloats'

describe('XP effects', () => {
  it('floats the XP gained', () => {
    const { container } = render(<XpFloats />)
    act(() => store.set((s) => ({ ...s, xp: s.xp + 23 })))
    expect(container.querySelector('.xp-float')).toHaveTextContent('+23 XP')
  })
  it('shows a level-up modal when a new version is reached', () => {
    render(<LevelUp />)
    act(() => store.set((s) => ({ ...s, xp: 320 })))
    expect(screen.getByText('v0.2')).toBeInTheDocument()
    expect(screen.getByText('Junior I')).toBeInTheDocument()
    expect(document.querySelectorAll('.confetti i').length).toBeGreaterThan(10)
  })
})

describe('reduced motion', () => {
  it('turns off floats and confetti', () => {
    const orig = window.matchMedia
    window.matchMedia = ((q: string) => ({ matches: q.includes('reduce') })) as never
    try {
      const { container } = render(
        <>
          <XpFloats />
          <LevelUp />
        </>,
      )
      act(() => store.set((s) => ({ ...s, xp: 400 })))
      expect(container.querySelector('.xp-float')).toBeNull()
      expect(document.querySelectorAll('.confetti i')).toHaveLength(0)
      expect(screen.getByText('v0.2')).toBeInTheDocument()
    } finally {
      window.matchMedia = orig
    }
  })
})
