import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { unitPool } from '../../content'
import { store } from '../../core/store'
import { UnitTest } from './UnitTest'

/** Answers the current question correctly or not, matching it by its visible text. */
function answer(correct: boolean) {
  const text = document.querySelector('.qv__q')!.textContent
  const q = unitPool('percent').find((x) => x.q === text)!
  const target = correct ? q.options[q.answer] : q.options.find((_, i) => i !== q.answer)!
  const btn = [...document.querySelectorAll('.opt')].find(
    (b) => b.textContent!.slice(1) === target,
  )!
  fireEvent.click(btn)
}

describe('UnitTest run', () => {
  it('runs 10 questions with feedback, Enter for next, and records the run', () => {
    render(<UnitTest id="percent" />)
    for (let i = 0; i < 10; i++) {
      expect(screen.getByText(`${i + 1} / 10`)).toBeInTheDocument()
      answer(i % 2 === 0)
      expect(screen.getByRole('status')).toBeInTheDocument()
      fireEvent.keyDown(window, { key: 'Enter' })
    }
    expect(screen.getByRole('heading', { name: 'Build flaky' })).toBeInTheDocument()
    expect(screen.getByText(/5 failed, 5 passed, 10 total/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Review these' })).toBeInTheDocument()
    expect(document.querySelectorAll('.miss')).toHaveLength(5)
    expect(screen.getByRole('link', { name: /read next lesson: ratio/i })).toBeInTheDocument()
    const s = store.get()
    expect(s.modStats.percent).toEqual({ n: 10, right: 5 })
    expect(s.runs).toHaveLength(1)
    expect(s.runs[0]).toMatchObject({ kind: 'unit', module: 'percent', total: 10, right: 5 })
  })
  it('asks before quitting mid-run', () => {
    render(<UnitTest id="percent" />)
    answer(true)
    fireEvent.click(screen.getByRole('button', { name: /quit run/i }))
    expect(screen.getByRole('heading', { name: /quit this run/i })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /keep going/i }))
    expect(store.get().runs).toHaveLength(0)
    expect(store.get().modStats.percent.n).toBe(1)
  })
})

describe('Run summary', () => {
  it('retries with a fresh run', () => {
    render(<UnitTest id="percent" />)
    for (let i = 0; i < 10; i++) {
      answer(true)
      fireEvent.keyDown(window, { key: 'Enter' })
    }
    expect(screen.getByRole('heading', { name: 'Build passing' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(screen.getByText('1 / 10')).toBeInTheDocument()
  })
})

describe('XP from unit tests', () => {
  it('pays XP for correct answers only', () => {
    render(<UnitTest id="percent" />)
    answer(false)
    expect(store.get().xp).toBe(0)
    fireEvent.keyDown(window, { key: 'Enter' })
    answer(true)
    expect(store.get().xp).toBeGreaterThanOrEqual(15)
  })
})

describe('hints', () => {
  it('removes one wrong option and halves the XP', () => {
    render(<UnitTest id="percent" />)
    fireEvent.click(screen.getByRole('button', { name: /hint/i }))
    expect(document.querySelectorAll('.opt[data-hidden]')).toHaveLength(1)
    answer(true)
    const xp = store.get().xp
    // base 10–30 (+5 speed) halved
    expect(xp).toBeGreaterThanOrEqual(8)
    expect(xp).toBeLessThanOrEqual(18)
  })
})
