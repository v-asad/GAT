import { render, screen, fireEvent } from '@testing-library/react'
import { createElement } from 'react'
import { describe, expect, it } from 'vitest'
import { Deploy } from '../screens/deploy/Deploy'
import { feedBack } from './finishMock'
import { daysToExam, deployGate } from './gate'
import type { MockResult } from './mock'
import { moduleStatus } from './progress'
import { defaultState, type AppState } from './state'
import { store } from './store'

const exam = (date: string): AppState => ({
  ...defaultState(),
  settings: { ...defaultState().settings, examDate: date },
})

describe('deploy gate', () => {
  it('counts days to the exam in local time', () => {
    const now = new Date(2026, 11, 15, 23, 30)
    expect(daysToExam(exam('2026-12-17'), now)).toBe(2)
    expect(daysToExam(exam('2026-12-16'), now)).toBe(1)
    expect(daysToExam(defaultState(), now)).toBeNull()
  })
  it('is locked until 12 green modules, exam eve, or a forced deploy', () => {
    const now = new Date(2026, 11, 15, 9)
    expect(deployGate(exam('2026-12-17'), now)).toMatchObject({ open: false, needed: 12 })
    expect(deployGate(exam('2026-12-16'), now)).toMatchObject({ open: true, reason: 'eve' })
    expect(deployGate({ ...defaultState(), forceDeploy: true }, now).reason).toBe('forced')
  })
  it('explains the gate on the Deploy screen and can be forced', () => {
    render(createElement(Deploy))
    expect(screen.getByText(/deploy is gated/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /deploy anyway/i }))
    expect(store.get().forceDeploy).toBe(true)
    expect(screen.getByRole('button', { name: /start full mock/i })).toBeVisible()
  })
})

describe('mock misses flow back', () => {
  it('files bugs and knocks a green module down to flaky', () => {
    const green: AppState = {
      ...defaultState(),
      lessons: { percent: { card: 5, done: true } },
      runs: [{ id: 'r', kind: 'unit', module: 'percent', at: 100, total: 10, right: 9, ms: 1 }],
    }
    expect(moduleStatus(green, 'percent')).toBe('passing')
    const r = {
      items: [
        { qid: 'percent-q1', section: 'quant', picked: 1, flagged: false, ms: 1, correct: false },
        { qid: 'percent-q2', section: 'quant', picked: 1, flagged: false, ms: 1, correct: true },
      ],
    } as MockResult
    const s = feedBack(green, r, 200)
    expect(s.bugs['percent-q1']).toBeDefined()
    expect(s.bugs['percent-q2']).toBeUndefined()
    expect(s.modStats.percent).toEqual({ n: 2, right: 1 })
    expect(moduleStatus(s, 'percent')).toBe('flaky')
    // a new passing unit run clears it
    const again = { ...s, runs: [...s.runs, { ...green.runs[0], id: 'r2', at: 300 }] }
    expect(moduleStatus(again, 'percent')).toBe('passing')
  })
})
