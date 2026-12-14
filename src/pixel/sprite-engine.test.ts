import { describe, expect, it } from 'vitest'
import { DUCK_MOODS, duckMap } from './duck-data'
import { patch, size, toRuns } from './sprite-engine'

describe('sprite engine', () => {
  it('merges horizontal runs and skips transparent pixels', () => {
    const runs = toRuns(['.AAB', 'A..A'], { A: 'red', B: 'blue' })
    expect(runs).toEqual([
      { x: 1, y: 0, w: 2, color: 'red' },
      { x: 3, y: 0, w: 1, color: 'blue' },
      { x: 0, y: 1, w: 1, color: 'red' },
      { x: 3, y: 1, w: 1, color: 'red' },
    ])
  })
  it('patches without mutating the source', () => {
    const src = ['...']
    expect(patch(src, [[0, 1, 'X']])).toEqual(['.X.'])
    expect(src).toEqual(['...'])
  })
  it('every duck mood is 12x12 and differs from idle except idle itself', () => {
    const idle = duckMap('idle').join('')
    for (const m of DUCK_MOODS) {
      expect(size(duckMap(m))).toEqual({ w: 12, h: 12 })
      if (m !== 'idle') expect(duckMap(m).join('')).not.toBe(idle)
    }
  })
})
