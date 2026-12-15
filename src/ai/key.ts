import { useSyncExternalStore } from 'react'

/**
 * The Claude API key lives in its own localStorage entry, never in the app state, so it is
 * not included in exports or backups. It never leaves this browser except in requests to
 * api.anthropic.com.
 */
export const AI_KEY = 'gat.ai'

export const MODELS = [
  { id: 'claude-opus-5-5', label: 'Claude Opus 5.5 (best)' },
  { id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5 (faster, cheaper)' },
  { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5 (fastest, cheapest)' },
] as const
export type ModelId = (typeof MODELS)[number]['id']

export interface AiConfig {
  key: string
  model: ModelId
}

const listeners = new Set<() => void>()
let cache: { raw: string | null; value: AiConfig | null } = { raw: null, value: null }

function read(): AiConfig | null {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(AI_KEY)
  } catch {
    return null
  }
  if (raw === cache.raw) return cache.value
  let value: AiConfig | null = null
  try {
    const p = raw ? JSON.parse(raw) : null
    if (p && typeof p.key === 'string' && p.key)
      value = { key: p.key, model: MODELS.some((m) => m.id === p.model) ? p.model : MODELS[0].id }
  } catch {
    value = null
  }
  cache = { raw, value }
  return value
}

export const getAi = read

export function setAi(cfg: AiConfig | null) {
  try {
    if (cfg) localStorage.setItem(AI_KEY, JSON.stringify(cfg))
    else localStorage.removeItem(AI_KEY)
  } catch {
    /* storage unavailable */
  }
  listeners.forEach((l) => l())
}

/** The current AI config, or null when no key is set (AI features are then hidden). */
export function useAi(): AiConfig | null {
  return useSyncExternalStore((l) => {
    listeners.add(l)
    return () => listeners.delete(l)
  }, read)
}
