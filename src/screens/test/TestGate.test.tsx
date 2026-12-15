import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { store } from '../../core/store'
import { TestGate } from './TestGate'
import { TestHub } from './TestHub'

describe('unit-test unlock', () => {
  it('locks tests until the lesson is done', () => {
    render(<TestGate id="percent">secret runner</TestGate>)
    expect(screen.getByRole('heading', { name: /tests locked/i })).toBeInTheDocument()
    expect(screen.queryByText('secret runner')).toBeNull()
  })
  it('opens once the lesson is complete, and the hub reflects it', () => {
    store.set((s) => ({ ...s, lessons: { percent: { card: 5, done: true } } }))
    render(
      <>
        <TestGate id="percent">secret runner</TestGate>
        <TestHub />
      </>,
    )
    expect(screen.getByText('secret runner')).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Run' })).toHaveLength(1)
    expect(screen.getAllByRole('link', { name: /read lesson first/i })).toHaveLength(19)
  })
  it('persists lesson progress in localStorage', () => {
    store.set((s) => ({ ...s, lessons: { algebra: { card: 2, done: false } } }))
    expect(JSON.parse(localStorage.getItem('gat.state')!).lessons.algebra.card).toBe(2)
  })
})
