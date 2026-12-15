import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { exportState } from '../core/storage'
import { store } from '../core/store'
import { ToastProvider } from '../ui'
import { AiSettings } from './AiSettings'
import { base } from './claude'
import { AI_KEY, getAi } from './key'

describe('bring your own key', () => {
  it('saves the key to its own localStorage entry, outside exports', () => {
    render(
      <ToastProvider>
        <AiSettings />
      </ToastProvider>,
    )
    expect(screen.getByRole('note')).toHaveTextContent(/localStorage only/i)
    fireEvent.change(screen.getByLabelText('Claude API key'), {
      target: { value: 'sk-ant-test-1234567890' },
    })
    fireEvent.click(screen.getByRole('button', { name: /save key/i }))
    expect(JSON.parse(localStorage.getItem(AI_KEY)!)).toEqual({
      key: 'sk-ant-test-1234567890',
      model: 'claude-opus-5-5',
    })
    expect(exportState(store.get())).not.toContain('sk-ant')
    expect(screen.getByText(/key saved:/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /remove key/i }))
    expect(getAi()).toBeNull()
  })
  it('turns on refusal fallbacks except on Haiku', () => {
    expect(base({ key: 'k', model: 'claude-opus-5-5' })).toMatchObject({ fallbacks: 'default' })
    expect(base({ key: 'k', model: 'claude-haiku-5-5' })).not.toHaveProperty('fallbacks')
  })
})

import { aiError } from './claude'
describe('aiError', () => {
  it('explains common failures', () => {
    expect(aiError({ status: 401, message: 'x' })).toMatch(/rejected/)
    expect(aiError({ status: 429, message: 'x' })).toMatch(/rate limited/i)
    expect(aiError(new Error('boom'))).toBe('boom')
  })
})
