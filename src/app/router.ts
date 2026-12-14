import { useEffect, useState } from 'react'

export const ROUTES = ['home', 'learn', 'test', 'deploy', 'bugs', 'stickers', 'settings'] as const
export type RouteName = (typeof ROUTES)[number]

export interface Route {
  name: RouteName | 'not-found'
  /** Extra path segments, e.g. #learn/ratio → ["ratio"]. */
  params: string[]
}

export function parseHash(hash: string): Route {
  const [head = '', ...params] = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  if (head === '') return { name: 'home', params: [] }
  return (ROUTES as readonly string[]).includes(head)
    ? { name: head as RouteName, params }
    : { name: 'not-found', params: [head, ...params] }
}

export function href(name: RouteName, ...params: string[]): string {
  return '#' + [name, ...params].join('/')
}

export function navigate(name: RouteName, ...params: string[]): void {
  window.location.hash = href(name, ...params)
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(window.location.hash))
  useEffect(() => {
    const on = () => {
      setRoute(parseHash(window.location.hash))
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}
