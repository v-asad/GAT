import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { SprintChip, SprintRecap } from '../fx/SprintTimer'
import { BREAK_MS, FOCUS_MS, LONG_BREAK_MS, startSprint, tickSprint } from './sprint'
import { defaultState } from './state'
import { store } from './store'

describe('sprint timer', () => {
  it('runs 25 minutes of focus, then a 5-minute break, recording the sprint', () => {
    let s = startSprint({ ...defaultState(), xp: 100 }, 0)
    s = { ...s, xp: 160 }
    expect(tickSprint(s, FOCUS_MS - 1)).toBe(s)
    s = tickSprint(s, FOCUS_MS)
    expect(s.sprint).toMatchObject({ phase: 'break', done: 1, endsAt: FOCUS_MS + BREAK_MS })
    expect(s.sprint.recap).toMatchObject({ xp: 60, long: false })
    expect(s.streak.days).toBe(1)
    s = tickSprint(s, FOCUS_MS + BREAK_MS)
    expect(s.sprint.phase).toBe('idle')
  })
  it('gives a long break every 4 sprints', () => {
    let s = { ...defaultState(), sprint: { ...defaultState().sprint, done: 3 } }
    s = tickSprint(startSprint(s, 0), FOCUS_MS)
    expect(s.sprint.endsAt).toBe(FOCUS_MS + LONG_BREAK_MS)
    expect(s.sprint.recap?.long).toBe(true)
  })
  it('keeps running with absolute time and shows a recap', () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] })
    try {
      render(
        <>
          <SprintChip />
          <SprintRecap />
        </>,
      )
      fireEvent.click(screen.getByRole('button', { name: /sprint/i }))
      expect(store.get().sprint.phase).toBe('focus')
      act(() => {
        vi.advanceTimersByTime(FOCUS_MS + 1000)
      })
      expect(store.get().sprint.phase).toBe('break')
      expect(screen.getByRole('heading', { name: /sprint shipped/i })).toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })
})
