import { useSyncExternalStore } from 'react'
import type { AppState } from './state'
import { load, safeStorage, save, type KV } from './storage'

type Listener = () => void
export type Updater = (s: AppState) => AppState

export interface Store {
  get(): AppState
  set(u: Updater): void
  replace(s: AppState): void
  subscribe(l: Listener): () => void
  /** True when stored data was corrupt and had to be reset (a backup was kept). */
  recovered: boolean
}

export function createStore(kv: KV = safeStorage()): Store {
  const loaded = load(kv)
  let state = loaded.state
  const listeners = new Set<Listener>()
  const commit = (next: AppState) => {
    if (next === state) return
    state = next
    save(kv, state)
    listeners.forEach((l) => l())
  }
  return {
    get: () => state,
    set: (u) => commit(u(state)),
    replace: commit,
    subscribe(l) {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    recovered: loaded.recovered,
  }
}

export const store = createStore()

export function useStore<T>(select: (s: AppState) => T, s: Store = store): T {
  return useSyncExternalStore(s.subscribe, () => select(s.get()))
}
