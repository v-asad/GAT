import { act, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { MockResult } from '../../core/mock'
import { proctorMap } from '../../pixel/proctor-data'
import { BossFight } from './BossFight'
import { verdict } from './verdict'

const result = (right: number, total = 100): MockResult => ({
  id: 'm',
  kind: 'full',
  at: 0,
  score: (right / total) * 100,
  right,
  total,
  sections: {},
  items: [],
  used: 0,
  auto: false,
})

describe('The Proctor', () => {
  it('has a 16×16 sprite in every mood', () => {
    for (const m of ['idle', 'hurt', 'defeated', 'smug'] as const) {
      const map = proctorMap(m)
      expect(map).toHaveLength(16)
      expect(map.every((r) => r.length === 16)).toBe(true)
    }
  })
  it('picks a verdict and duck reaction from the score', () => {
    expect(verdict(90)).toMatchObject({ duck: 'cool', boss: 'defeated' })
    expect(verdict(72).duck).toBe('happy')
    expect(verdict(55).duck).toBe('sweat')
    expect(verdict(20)).toMatchObject({ duck: 'dead', boss: 'smug' })
  })
  it('reveals hits until HP matches the score', () => {
    vi.useFakeTimers()
    try {
      render(<BossFight result={result(86)} />)
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')
      for (let i = 0; i < 40; i++)
        act(() => {
          vi.advanceTimersByTime(50)
        })
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '14')
      expect(screen.getByText(/defeated/i)).toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })
})
