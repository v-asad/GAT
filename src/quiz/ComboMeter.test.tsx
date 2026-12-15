import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { answerReward } from '../core/rewards'
import { defaultState } from '../core/state'
import { ComboMeter } from './ComboMeter'
import type { Question } from '../content/types'

const q: Question = {
  id: 'q',
  module: 'm',
  diff: 1,
  q: 'q',
  options: ['a', 'b', 'c', 'd'],
  answer: 0,
  explain: 'e',
}

describe('combo', () => {
  it('builds with correct answers and resets on a miss', () => {
    let s = defaultState()
    const xps: number[] = []
    for (let i = 0; i < 4; i++) {
      const r = answerReward(s, { ...q, id: `q${i}` }, true, 1000)
      s = r.state
      xps.push(r.gain.xp)
    }
    expect(s.combo).toBe(4)
    expect(xps).toEqual([15, 15, 23, 23])
    s = answerReward(s, q, false, 1000).state
    expect(s.combo).toBe(0)
    expect(s.bestCombo).toBe(4)
  })
  it('shows the multiplier and glitches on a break', () => {
    const { rerender } = render(<ComboMeter combo={6} />)
    expect(screen.getByRole('status')).toHaveTextContent('6 in a row · 2× XP')
    rerender(<ComboMeter combo={0} />)
    expect(screen.getByRole('status')).toHaveTextContent('COMBO BROKEN ×6')
  })
})

describe('repeat decay', () => {
  it('pays 25% when the same question is answered again within 24h', () => {
    const now = 1_000_000_000
    let s = answerReward(defaultState(), q, true, 1000, now).state
    s = { ...s, combo: 0 }
    const again = answerReward(s, q, true, 1000, now + 60_000)
    expect(again.gain).toMatchObject({ xp: 4, reason: 'repeat (25%)' })
    const later = answerReward(s, q, true, 1000, now + 25 * 3600_000)
    expect(later.gain.xp).toBe(15)
  })
})
