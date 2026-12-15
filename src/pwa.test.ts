import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('PWA', () => {
  it('has an installable manifest with 192 and 512 icons', () => {
    const m = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'))
    expect(m.display).toBe('standalone')
    expect(m.start_url).toBe('./')
    const sizes = m.icons.map((i: { sizes: string }) => i.sizes)
    expect(sizes).toEqual(expect.arrayContaining(['192x192', '512x512']))
    expect(m.icons.some((i: { purpose?: string }) => i.purpose === 'maskable')).toBe(true)
    for (const i of m.icons) {
      const png = readFileSync(`public/${i.src}`)
      expect(png.subarray(1, 4).toString()).toBe('PNG')
    }
  })
  it('service worker caches the shell, skips cross-origin requests and supports updates', () => {
    const sw = readFileSync('public/sw.js', 'utf8')
    expect(sw).toMatch(/url\.origin !== self\.location\.origin/)
    expect(sw).toMatch(/skip-waiting/)
    expect(sw).toMatch(/mode === 'navigate'/)
  })
})
