import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { questionById } from '../../content'
import { applyDiagnostic, buildDiagnostic } from '../../core/diagnostic'
import { defaultState } from '../../core/state'
import { store } from '../../core/store'
import { seeded, startRun } from '../../quiz/engine'
import { Onboarding } from './Onboarding'

describe('diagnostic', () => {
  it('spreads 30 questions over every module', () => {
    const qs = buildDiagnostic(defaultState(), 30, seeded(1))
    expect(qs).toHaveLength(30)
    expect(new Set(qs.map((q) => q.module)).size).toBe(20)
  })
  it('sets per-module difficulty from accuracy', () => {
    const qs = ['percent-q1', 'percent-q2', 'ratio-q1', 'ratio-q2', 'series-q1', 'series-q2'].map(
      (id) => questionById(id)!,
    )
    const run = startRun('diagnostic', qs, { shuffleQuestions: false })
    const correct = [true, true, true, false, false, false]
    run.items.forEach((it, i) => {
      it.picked = 0
      it.correct = correct[i]
    })
    const s = applyDiagnostic(defaultState(), run)
    expect(s.ladder.percent.level).toBe(3)
    expect(s.ladder.ratio.level).toBe(2)
    expect(s.ladder.series.level).toBe(1)
    expect(s.onboarded).toBe(true)
  })
})

describe('onboarding', () => {
  it('collects the exam date with the duck guiding, and can be skipped', () => {
    render(<Onboarding />)
    expect(screen.getByText(/i'm your rubber duck/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /let's go/i }))
    fireEvent.change(screen.getByLabelText('Exam date'), { target: { value: '2026-12-17' } })
    expect(store.get().settings.examDate).toBe('2026-12-17')
    fireEvent.click(screen.getByRole('button', { name: /next/i }))
    expect(screen.getByText(/30-question diagnostic/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /skip diagnostic/i }))
    expect(store.get().onboarded).toBe(true)
  })
  it('starts the untimed diagnostic, or skips setup entirely', () => {
    const { unmount } = render(<Onboarding />)
    fireEvent.click(screen.getByRole('button', { name: /let's go/i }))
    fireEvent.click(screen.getByRole('button', { name: /next/i }))
    fireEvent.click(screen.getByRole('button', { name: /start diagnostic/i }))
    expect(screen.getByRole('heading', { name: /diagnostic · untimed/i })).toBeInTheDocument()
    expect(screen.getByText('1 / 30')).toBeInTheDocument()
    unmount()
    render(<Onboarding />)
    fireEvent.click(screen.getByRole('button', { name: /skip setup/i }))
    expect(store.get().onboarded).toBe(true)
  })
})
