import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import type { Question } from '../content/types'
import { QuestionView } from './QuestionView'

const q: Question = {
  id: 't',
  module: 'm',
  diff: 1,
  q: 'Two plus two?',
  options: ['3', '4', '5', '6'],
  answer: 1,
  explain: 'Because 2 + 2 = 4.',
}

function Harness({ reveal = true }: { reveal?: boolean }) {
  const [p, setP] = useState<number | null>(null)
  return <QuestionView question={q} order={[2, 1, 0, 3]} picked={p} onPick={setP} reveal={reveal} />
}

describe('QuestionView', () => {
  it('reveals right or wrong with the explanation', () => {
    render(<Harness />)
    fireEvent.click(screen.getByRole('button', { name: /5/ }))
    expect(screen.getByRole('status')).toHaveTextContent(/not quite.*B: 4.*2 \+ 2 = 4/i)
    expect(screen.getByRole('button', { name: /4/ })).toHaveAttribute('data-state', 'right')
  })
  it('maps letter keys through the shuffled order', () => {
    render(<Harness />)
    fireEvent.keyDown(window, { key: 'b' })
    expect(screen.getByRole('status')).toHaveTextContent(/correct/i)
  })
  it('hides feedback when reveal is off', () => {
    render(<Harness reveal={false} />)
    fireEvent.click(screen.getByRole('button', { name: /6/ }))
    expect(screen.queryByRole('status')).toBeNull()
    expect(screen.getByRole('button', { name: /6/ })).toHaveAttribute('data-state', 'picked')
  })
})
