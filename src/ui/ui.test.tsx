import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Button, Modal, ProgressBar, ToastProvider, useToast } from '.'

describe('UI kit', () => {
  it('Button defaults to type=button and applies variants', () => {
    render(<Button variant="xp">Go</Button>)
    const b = screen.getByRole('button', { name: 'Go' })
    expect(b).toHaveAttribute('type', 'button')
    expect(b).toHaveClass('btn', 'btn--xp')
  })
  it('ProgressBar clamps and exposes values', () => {
    render(<ProgressBar value={150} max={100} label="XP" />)
    const bar = screen.getByRole('progressbar', { name: 'XP' })
    expect(bar).toHaveAttribute('aria-valuenow', '150')
    expect(bar.querySelector('.bar__fill')).toHaveStyle({ width: '100%' })
  })
  it('Modal closes from its close button', () => {
    const onClose = vi.fn()
    render(
      <Modal open title="Hello" onClose={onClose}>
        body
      </Modal>,
    )
    fireEvent.click(screen.getByLabelText('Close'))
    expect(onClose).toHaveBeenCalled()
  })
  it('Toast appears and disappears', () => {
    vi.useFakeTimers()
    function Fire() {
      const t = useToast()
      return <button onClick={() => t({ text: 'Bug squashed', xp: 25 })}>fire</button>
    }
    render(
      <ToastProvider>
        <Fire />
      </ToastProvider>,
    )
    fireEvent.click(screen.getByText('fire'))
    expect(screen.getByText('Bug squashed')).toBeInTheDocument()
    expect(screen.getByText('+25')).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(3000))
    expect(screen.queryByText('Bug squashed')).not.toBeInTheDocument()
    vi.useRealTimers()
  })
})
