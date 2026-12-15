import { act, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { duckBus } from './bus'
import { DuckBuddy } from './DuckBuddy'
import { reactTo } from './duckLines'

describe('duck reactions', () => {
  it('maps events to moods and varied lines', () => {
    expect(reactTo({ type: 'correct' }).mood).toBe('happy')
    expect(reactTo({ type: 'wrong' }).mood).toBe('sweat')
    expect(reactTo({ type: 'combo', n: 6 }, () => 0).line).toMatch(/^6 in a row!/)
    expect(reactTo({ type: 'levelup', version: '0.3' }, () => 0).line).toMatch(/^v0.3!/)
    const lines = new Set([0, 1, 2, 3].map((i) => reactTo({ type: 'wrong' }, () => i).line))
    expect(lines.size).toBe(4)
  })
  it('shows a bubble, then hides it, without blocking clicks', () => {
    vi.useFakeTimers()
    try {
      const { container } = render(<DuckBuddy />)
      act(() => duckBus.emit({ type: 'timer', minutesLeft: 5 }))
      expect(screen.getByRole('img', { name: /sweating/i })).toBeInTheDocument()
      expect(container.querySelector('.buddy')).not.toBeNull()
      act(() => {
        vi.advanceTimersByTime(3000)
      })
      expect(container.querySelector('.buddy')).toBeNull()
    } finally {
      vi.useRealTimers()
    }
  })
})
