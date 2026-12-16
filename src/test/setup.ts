import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'
import { defaultState } from '../core/state'
import { store } from '../core/store'

afterEach(() => {
  cleanup()
  localStorage.clear()
  store.replace(defaultState())
})

// jsdom has no scrolling
window.scrollTo = () => {}
