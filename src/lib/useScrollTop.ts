import { useLayoutEffect } from 'react'

/** Scrolls the page to the top on mount and whenever the key changes, e.g. a new question. */
export function useScrollTop(key: unknown) {
  useLayoutEffect(() => {
    // keep the braces: newer browsers return a promise here, and React would call it as a cleanup
    window.scrollTo({ top: 0 })
  }, [key])
}
