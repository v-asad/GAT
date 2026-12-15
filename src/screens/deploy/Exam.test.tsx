import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { store } from '../../core/store'
import { Deploy } from './Deploy'
import { fmtClock } from '../../lib/clock'

describe('exam UI', () => {
  it('formats the clock', () => {
    expect(fmtClock(120 * 60_000)).toBe('2:00:00')
    expect(fmtClock(65_000)).toBe('1:05')
  })
  it('answers, flags, jumps via the palette and warns about blanks before submitting', () => {
    store.set((s) => ({ ...s, forceDeploy: true }))
    render(<Deploy />)
    fireEvent.click(screen.getByRole('button', { name: /start canary/i }))
    expect(screen.getByText('Q1 / 50')).toBeInTheDocument()
    fireEvent.click(document.querySelectorAll('.opt')[0])
    expect(screen.queryByRole('status')).toBeNull() // no feedback
    fireEvent.click(screen.getByRole('button', { name: /flag/i }))
    fireEvent.click(screen.getByRole('button', { name: 'Question 5, blank' }))
    expect(screen.getByText('Q5 / 50')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Question 1, flagged' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
    expect(screen.getByText(/49 questions are still blank/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /submit now/i }))
    expect(store.get().mock).toBeNull()
    expect(store.get().mocks).toHaveLength(1)
    expect(screen.getByRole('progressbar', { name: /proctor's hp/i })).toBeInTheDocument()
  })
  it('survives a reload and auto-submits at zero', () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] })
    try {
      store.set((s) => ({ ...s, forceDeploy: true }))
      render(<Deploy />)
      fireEvent.click(screen.getByRole('button', { name: /start canary/i }))
      const saved = JSON.parse(localStorage.getItem('gat.state')!)
      expect(saved.mock.items).toHaveLength(50)
      act(() => {
        vi.advanceTimersByTime(60 * 60_000 + 2000)
      })
      expect(store.get().mock).toBeNull()
      expect(store.get().mocks[0].auto).toBe(true)
    } finally {
      vi.useRealTimers()
    }
  })
})
