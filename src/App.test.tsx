import { act, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'
import { store } from './core/store'

describe('App shell', () => {
  it('renders home with the nav and level', () => {
    window.location.hash = ''
    store.set((s) => ({ ...s, onboarded: true }))
    render(<App />)
    expect(screen.getByRole('heading', { name: /ship your brain/i })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    expect(screen.getByText('v0.1')).toBeInTheDocument()
  })
  it('routes by hash and shows 404 for unknown routes', () => {
    store.set((s) => ({ ...s, onboarded: true }))
    render(<App />)
    act(() => {
      window.location.hash = '#learn'
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    expect(screen.getByRole('link', { name: /learn/i })).toHaveAttribute('aria-current', 'page')
    act(() => {
      window.location.hash = '#nowhere'
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    expect(screen.getByRole('heading', { name: /404/ })).toBeInTheDocument()
  })
})
