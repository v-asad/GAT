import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { store } from '../../core/store'
import { ModuleMap } from './ModuleMap'

describe('ModuleMap', () => {
  it('groups modules by section and locks tests until the lesson is read', () => {
    render(<ModuleMap />)
    const quant = screen.getByRole('region', { name: 'Quantitative' })
    expect(within(quant).getByRole('heading', { name: 'Percentages' })).toBeInTheDocument()
    expect(within(quant).getAllByText(/tests unlock when you finish/i)).toHaveLength(10)
  })
  it('shows run tests once a lesson is done', () => {
    store.set((s) => ({ ...s, lessons: { percent: { card: 5, done: true } } }))
    render(<ModuleMap />)
    expect(screen.getByRole('link', { name: 'Run tests' })).toHaveAttribute('href', '#test/percent')
    expect(screen.getByText('untested')).toBeInTheDocument()
  })
})
