import type Anthropic from '@anthropic-ai/sdk'
import type { AiConfig } from './key'

/**
 * Browser client using the learner's own key, loaded on demand so the SDK never weighs down
 * the main bundle. dangerouslyAllowBrowser is required for direct browser calls; it is
 * acceptable here because the key belongs to the person using the page and is never shipped
 * with the app.
 */
export async function client(cfg: AiConfig): Promise<Anthropic> {
  const { default: SDK } = await import('@anthropic-ai/sdk')
  return new SDK({ apiKey: cfg.key, dangerouslyAllowBrowser: true, maxRetries: 2 })
}

/**
 * Shared request options. Opus 5.5 and Sonnet 5.5 get server-side refusal fallbacks (routed by
 * refusal category); Haiku has none.
 */
export function base(cfg: AiConfig) {
  const fallback = cfg.model !== 'claude-haiku-5-5'
  return {
    model: cfg.model,
    ...(fallback
      ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const }
      : {}),
  }
}

/** Human-readable message for an API error (SDK errors carry an HTTP status). */
export function aiError(e: unknown): string {
  const status = (e as { status?: number })?.status
  const name = (e as Error)?.name
  if (status === 401) return 'That API key was rejected.'
  if (status === 403) return 'This key cannot use that model.'
  if (status === 429) return 'Rate limited. Wait a moment and try again.'
  if (status === 529) return 'Claude is overloaded right now. Try again shortly.'
  if (name === 'APIConnectionError') return 'Could not reach the Claude API. Are you online?'
  if (status) return `Claude API error ${status}: ${(e as Error).message}`
  return (e as Error)?.message ?? 'Something went wrong.'
}

/** One tiny request to check the key works. */
export async function testKey(cfg: AiConfig): Promise<void> {
  const res = await (
    await client(cfg)
  ).beta.messages.create({
    ...base(cfg),
    max_tokens: 64,
    output_config: { effort: 'low' },
    messages: [{ role: 'user', content: 'Reply with the single word: quack' }],
  })
  if (res.stop_reason === 'refusal') throw new Error('The model declined the test request.')
}
