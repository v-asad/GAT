import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { questionById } from '../content'
import { AskDuck } from './AskDuck'
import { setAi } from './key'
import { tutorPrompt } from './tutor'

const q = questionById('percent-q4')!

describe('ask the duck', () => {
  it('never reveals the answer in a pre-answer hint', () => {
    const p = tutorPrompt(q, 'hint')
    expect(p).toMatch(/do not state the answer/i)
    expect(p).not.toMatch(/correct answer is/i)
    expect(tutorPrompt(q, 'fastest', [1, 0, 2, 3])).toMatch(/correct answer is A\) 25%/)
  })
  it('is hidden without a key', () => {
    const { container } = render(<AskDuck question={q} answered={false} />)
    expect(container).toBeEmptyDOMElement()
  })
  it('offers a half-XP hint before answering and free help after', () => {
    setAi({ key: 'sk-ant-x', model: 'claude-opus-5-5' })
    const onHint = vi.fn()
    const { rerender } = render(<AskDuck question={q} answered={false} onHint={onHint} />)
    expect(screen.getByRole('button', { name: /ask the duck \(½ xp\)/i })).toBeInTheDocument()
    rerender(<AskDuck question={q} answered onHint={onHint} />)
    expect(screen.getByRole('button', { name: /fastest method/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /explain it differently/i })).toBeInTheDocument()
    expect(onHint).not.toHaveBeenCalled()
    setAi(null)
  })
})
