import { describe, expect, it } from 'vitest'
import { applyTheme } from './theme'

describe('applyTheme', () => {
  it('sets and clears data-theme', () => {
    const el = document.createElement('html')
    applyTheme('dark', el)
    expect(el.dataset.theme).toBe('dark')
    applyTheme('light', el)
    expect(el.dataset.theme).toBe('light')
    applyTheme('system', el)
    expect(el.hasAttribute('data-theme')).toBe(false)
  })
})
