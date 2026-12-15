import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { store } from '../../core/store'
import { Lesson } from './Lesson'

describe('Lesson player', () => {
  it('moves with buttons and arrow keys and saves the position', () => {
    render(<Lesson id="percent" />)
    expect(screen.getByRole('heading', { name: /percent means/i })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /next/i }))
    expect(screen.getByRole('heading', { name: /worked example/i })).toBeInTheDocument()
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))
    })
    expect(screen.getByRole('heading', { name: /successive/i })).toBeInTheDocument()
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }))
    })
    expect(store.get().lessons.percent.card).toBe(1)
  })
  it('resumes where you left off and supports swipes', () => {
    store.set((s) => ({ ...s, lessons: { percent: { card: 2, done: false } } }))
    render(<Lesson id="percent" />)
    const card = screen.getByRole('heading', { name: /successive/i }).closest('article')!
    fireEvent.pointerDown(card, { clientX: 300 })
    fireEvent.pointerUp(card, { clientX: 100 })
    expect(screen.getByRole('heading', { name: /base changes/i })).toBeInTheDocument()
    expect(screen.getAllByRole('tab')).toHaveLength(5)
  })
  it('shows 404 for unknown modules', () => {
    render(<Lesson id="nope" />)
    expect(screen.getByRole('heading', { name: /404/ })).toBeInTheDocument()
  })
})

describe('Quick checks', () => {
  it('gives instant feedback and completes the lesson after the checks', () => {
    store.set((s) => ({ ...s, lessons: { ratio: { card: 4, done: false } } }))
    render(<Lesson id="ratio" />)
    fireEvent.click(screen.getByRole('button', { name: /Rs 500/ }))
    expect(screen.getByRole('status')).toHaveTextContent(/correct/i)
    fireEvent.click(screen.getByRole('button', { name: /next check/i }))
    fireEvent.click(screen.getByRole('button', { name: /2 : 5/ }))
    expect(screen.getByRole('status')).toHaveTextContent(/not quite/i)
    expect(store.get().lessons.ratio.done).toBe(false)
    fireEvent.click(screen.getByRole('button', { name: /complete lesson/i }))
    expect(store.get().lessons.ratio.done).toBe(true)
    expect(screen.getByRole('link', { name: /run tests/i })).toBeInTheDocument()
  })
})
