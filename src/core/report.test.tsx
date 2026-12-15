import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { syncLocalContent, questionById, unitPool } from '../content'
import { ReportsCard } from '../screens/ReportsCard'
import { answerReward } from './rewards'
import { reportQuestion } from './report'
import { buildSquash } from './squash'
import { defaultState } from './state'
import { store } from './store'

const q = questionById('percent-q2')!

describe('report a question', () => {
  it('hides it, removes the bug, undoes the miss and refunds XP once', () => {
    let s = answerReward(defaultState(), q, false, 1000, 0).state
    expect(s.bugs[q.id]).toBeDefined()
    expect(s.modStats.percent.n).toBe(1)
    const r = reportQuestion(s, q.id, 5)
    s = r.state
    expect(r.refund).toBe(10)
    expect(s.xp).toBe(10)
    expect(s.bugs[q.id]).toBeUndefined()
    expect(s.modStats.percent.n).toBe(0)
    expect(reportQuestion(s, q.id).refund).toBe(0)
    syncLocalContent([], s.reported)
    expect(unitPool('percent').map((x) => x.id)).not.toContain(q.id)
    expect(buildSquash(s)).toEqual([])
    syncLocalContent([], {})
  })
  it('lists reports in settings and can restore them', () => {
    store.set((s) => reportQuestion(s, q.id).state)
    render(<ReportsCard />)
    expect(screen.getByRole('heading', { name: /reported questions \(1\)/i })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /restore/i }))
    expect(store.get().reported).toEqual({})
  })
})
