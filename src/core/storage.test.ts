import { describe, expect, it } from 'vitest'
import { SCHEMA_VERSION, defaultState, migrate } from './state'
import { BACKUP_KEY, STORAGE_KEY, exportState, importState, load, type KV } from './storage'
import { createStore } from './store'

const mem = (init: Record<string, string> = {}): KV & { data: Record<string, string> } => {
  const data = { ...init }
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => void (data[k] = v) }
}

describe('state migrations', () => {
  it('upgrades schema-less data and fills defaults', () => {
    const s = migrate({ xp: 120 })
    expect(s.schema).toBe(SCHEMA_VERSION)
    expect(s.xp).toBe(120)
    expect(s.settings.theme).toBe('system')
  })
  it('refuses data from a newer version', () => {
    expect(() => migrate({ schema: SCHEMA_VERSION + 1 })).toThrow(/newer/)
  })
  it('merges partial settings', () => {
    const s = migrate({ ...defaultState(), settings: { sound: true } })
    expect(s.settings).toMatchObject({ sound: true, theme: 'system', gatType: 'A' })
  })
})

describe('storage', () => {
  it('returns defaults when empty', () => {
    expect(load(mem()).state.xp).toBe(0)
  })
  it('backs up corrupt data and recovers', () => {
    const kv = mem({ [STORAGE_KEY]: '{not json' })
    const r = load(kv)
    expect(r.recovered).toBe(true)
    expect(kv.data[BACKUP_KEY]).toBe('{not json')
  })
  it('persists through the store and survives a reload', () => {
    const kv = mem()
    const a = createStore(kv)
    a.set((s) => ({ ...s, xp: s.xp + 50 }))
    expect(createStore(kv).get().xp).toBe(50)
  })
  it('notifies subscribers once per change', () => {
    const st = createStore(mem())
    let n = 0
    st.subscribe(() => n++)
    st.set((s) => ({ ...s, xp: 1 }))
    st.set((s) => s)
    expect(n).toBe(1)
  })
  it('export and import round-trip', () => {
    const s = { ...defaultState(), xp: 999 }
    expect(importState(exportState(s))).toEqual(s)
  })
  it('rejects foreign files', () => {
    expect(() => importState('{"hello":1}')).toThrow(/not a GAT backup/)
    expect(() => importState('nope')).toThrow(/not valid JSON/)
  })
})
