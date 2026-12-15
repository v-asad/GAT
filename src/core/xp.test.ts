import { describe, expect, it } from 'vitest'
import { comboMultiplier, xpFor } from './xp'

describe('xpFor', () => {
  it('pays base XP by difficulty plus a speed bonus under 60s', () => {
    expect(xpFor({ type: 'answer', diff: 1, correct: true, ms: 70_000 })).toBe(10)
    expect(xpFor({ type: 'answer', diff: 2, correct: true, ms: 60_000 })).toBe(20)
    expect(xpFor({ type: 'answer', diff: 3, correct: true, ms: 59_999 })).toBe(35)
    expect(xpFor({ type: 'answer', diff: 1, correct: true, ms: 5_000 })).toBe(15)
  })
  it('never pays or subtracts for wrong answers', () => {
    expect(xpFor({ type: 'answer', diff: 3, correct: false, ms: 1000 })).toBe(0)
  })
  it('pays fixed rewards', () => {
    expect(xpFor({ type: 'bug' })).toBe(25)
    expect(xpFor({ type: 'lesson' })).toBe(50)
    expect(xpFor({ type: 'module-green' })).toBe(100)
    expect(xpFor({ type: 'lts' })).toBe(200)
    expect(xpFor({ type: 'quest' })).toBe(75)
  })
  it('pays mock score × 5, never negative', () => {
    expect(xpFor({ type: 'mock', score: 72 })).toBe(360)
    expect(xpFor({ type: 'mock', score: 71.6 })).toBe(360)
    expect(xpFor({ type: 'mock', score: -3 })).toBe(0)
  })
})

describe('combo multipliers', () => {
  it('steps up at 3, 6 and 10 in a row', () => {
    expect([1, 2, 3, 5, 6, 9, 10, 25].map(comboMultiplier)).toEqual([1, 1, 1.5, 1.5, 2, 2, 3, 3])
  })
  it('applies to answer XP', () => {
    expect(xpFor({ type: 'answer', diff: 1, correct: true, ms: 1000, combo: 3 })).toBe(23)
    expect(xpFor({ type: 'answer', diff: 2, correct: true, ms: 90_000, combo: 6 })).toBe(40)
    expect(xpFor({ type: 'answer', diff: 3, correct: true, ms: 1000, combo: 10 })).toBe(105)
  })
})

describe('anti-farming', () => {
  it('pays 25% for a repeat within 24 hours', () => {
    expect(xpFor({ type: 'answer', diff: 2, correct: true, ms: 1000, repeat: true })).toBe(6)
  })
  it('halves XP after a hint', () => {
    expect(xpFor({ type: 'answer', diff: 3, correct: true, ms: 1000, hinted: true })).toBe(18)
    expect(
      xpFor({ type: 'answer', diff: 3, correct: true, ms: 1000, hinted: true, repeat: true }),
    ).toBe(4)
  })
  it('still never subtracts for wrong answers', () => {
    expect(xpFor({ type: 'answer', diff: 3, correct: false, ms: 1, hinted: true })).toBe(0)
  })
})
