import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { countdown, todayQueue } from '../../core/queue'
import { defaultState } from '../../core/state'
import { store } from '../../core/store'
import { Home } from './Home'

describe('home', () => {
  it('counts down to the exam in local time', () => {
    const s = {
      ...defaultState(),
      settings: { ...defaultState().settings, examDate: '2026-12-17' },
    }
    expect(countdown(s, new Date(2026, 11, 15, 6))).toEqual({ days: 1, hours: 18 })
    expect(countdown(defaultState())).toBeNull()
  })
  it('builds the queue from due bugs and the plan', () => {
    const s = {
      ...defaultState(),
      bugs: {
        'percent-q1': {
          qid: 'percent-q1',
          module: 'percent',
          createdAt: 0,
          misses: 1,
          clean: 0,
          box: 0,
          due: 0,
          session: 1,
        },
      },
    }
    const q = todayQueue(s, new Date(2026, 11, 15, 9))
    expect(q[0].title).toBe('Squash 1 due bug')
    expect(q[1].title).toMatch(/^Read the docs/)
  })
  it('starts a sprint and opens the first item in one tap', () => {
    render(<Home />)
    expect(screen.getByRole('heading', { name: /today's queue/i })).toBeInTheDocument()
    fireEvent.click(
      screen.getByRole('button', { name: /start sprint → read the docs: percentages/i }),
    )
    expect(store.get().sprint.phase).toBe('focus')
    expect(window.location.hash).toBe('#learn/percent')
  })
})
