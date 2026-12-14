import { describe, expect, it } from 'vitest'
import { href, parseHash } from './router'

describe('router', () => {
  it('parses known routes and params', () => {
    expect(parseHash('')).toEqual({ name: 'home', params: [] })
    expect(parseHash('#learn/ratio')).toEqual({ name: 'learn', params: ['ratio'] })
    expect(parseHash('#/test/algebra/2')).toEqual({ name: 'test', params: ['algebra', '2'] })
  })
  it('flags unknown routes', () => {
    expect(parseHash('#nope').name).toBe('not-found')
  })
  it('builds hrefs', () => {
    expect(href('learn', 'ratio')).toBe('#learn/ratio')
  })
})
