import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Bug } from '../../core/bugs'
import { buildSquash } from '../../core/squash'
import { defaultState } from '../../core/state'
import { store } from '../../core/store'
import { Bugs } from './Bugs'

const bug = (qid: string, module: string, due: number, squashedAt?: number): Bug => ({
  qid,
  module,
  createdAt: 0,
  misses: 1,
  clean: 0,
  box: 0,
  due,
  session: 1,
  ...(squashedAt ? { squashedAt } : {}),
})

const now = Date.now()
const bugs = {
  'percent-q1': bug('percent-q1', 'percent', now + 60 * 60_000),
  'percent-q2': bug('percent-q2', 'percent', 0),
  'ratio-q1': bug('ratio-q1', 'ratio', 0),
  'ratio-q2': bug('ratio-q2', 'ratio', 0, 5),
}

describe('bug backlog screen', () => {
  it('groups open bugs by module with due times', () => {
    store.set((s) => ({ ...s, bugs }))
    render(<Bugs />)
    expect(screen.getByRole('region', { name: /percentages/i })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: /ratio/i })).toBeInTheDocument()
    expect(document.querySelectorAll('.bug[data-due="true"]')).toHaveLength(2)
    expect(screen.getByText(/in (59 min|1 h)/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /squash run \(2 due\)/i })).toHaveAttribute(
      'href',
      '#bugs/squash',
    )
  })
  it('squash runs start with due bugs and skip squashed ones', () => {
    const ids = buildSquash({ ...defaultState(), bugs }, now).map((q) => q.id)
    expect(ids.slice(0, 2).sort()).toEqual(['percent-q2', 'ratio-q1'])
    expect(ids).toEqual(expect.arrayContaining(['percent-q1']))
    expect(ids).not.toContain('ratio-q2')
  })
})
