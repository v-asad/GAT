import { defaultState, migrate, type AppState } from './state'

export const STORAGE_KEY = 'gat.state'
export const BACKUP_KEY = 'gat.state.backup'
const APP_ID = 'gat-ship-it'

export interface KV {
  getItem(k: string): string | null
  setItem(k: string, v: string): void
}

/** localStorage when available, else an in-memory map (private mode, tests, SSR). */
export function safeStorage(): KV {
  try {
    const k = '__gat_probe__'
    localStorage.setItem(k, '1')
    localStorage.removeItem(k)
    return localStorage
  } catch {
    const m = new Map<string, string>()
    return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) }
  }
}

/** Loads state. Corrupt or unreadable data is backed up and replaced with defaults. */
export function load(kv: KV): { state: AppState; recovered: boolean } {
  const raw = kv.getItem(STORAGE_KEY)
  if (raw == null) return { state: defaultState(), recovered: false }
  try {
    return { state: migrate(JSON.parse(raw)), recovered: false }
  } catch {
    try {
      kv.setItem(BACKUP_KEY, raw)
    } catch {
      /* storage full: nothing more to do */
    }
    return { state: defaultState(), recovered: true }
  }
}

export function save(kv: KV, state: AppState): boolean {
  try {
    kv.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

export function exportState(state: AppState, now: Date = new Date()): string {
  return JSON.stringify({ app: APP_ID, exportedAt: now.toISOString(), state }, null, 2)
}

export function importState(text: string): AppState {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('That file is not valid JSON.')
  }
  const p = parsed as { app?: unknown; state?: unknown }
  if (!p || p.app !== APP_ID || p.state == null) throw new Error('That file is not a GAT backup.')
  return migrate(p.state)
}
