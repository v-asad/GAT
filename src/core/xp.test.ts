import { describe, expect, it } from 'vitest'
import { xpFor } from './xp'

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
