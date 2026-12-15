import type { AppState } from './state'
import { markSprint } from './streak'

const MIN = 60_000
export const FOCUS_MS = 25 * MIN
export const BREAK_MS = 5 * MIN
export const LONG_BREAK_MS = 15 * MIN
/** Every 4th sprint earns a long break. */
export const LONG_EVERY = 4

export interface SprintState {
  phase: 'focus' | 'break' | 'idle'
  /** Phase end, epoch ms (absolute so it survives reloads and background tabs). */
  endsAt: number
  /** XP when the focus phase started, for the recap. */
  startXp: number
  /** Sprints completed, ever. */
  done: number
  /** Recap of the sprint that just ended, shown during the break. */
  recap: { xp: number; streak: number; long: boolean } | null
}

export const idleSprint = (): SprintState => ({
  phase: 'idle',
  endsAt: 0,
  startXp: 0,
  done: 0,
  recap: null,
})

export function startSprint(s: AppState, now = Date.now()): AppState {
  return {
    ...s,
    sprint: { ...s.sprint, phase: 'focus', endsAt: now + FOCUS_MS, startXp: s.xp, recap: null },
  }
}

export function stopSprint(s: AppState): AppState {
  return { ...s, sprint: { ...s.sprint, phase: 'idle', endsAt: 0, recap: null } }
}

/** Moves focus → break (recording the sprint) and break → idle when their time is up. */
export function tickSprint(s: AppState, now = Date.now()): AppState {
  const sp = s.sprint
  if (sp.phase === 'idle' || now < sp.endsAt) return s
  if (sp.phase === 'focus') {
    const done = sp.done + 1
    const long = done % LONG_EVERY === 0
    const marked = markSprint(s, new Date(sp.endsAt))
    return {
      ...marked,
      sprint: {
        ...sp,
        phase: 'break',
        done,
        endsAt: sp.endsAt + (long ? LONG_BREAK_MS : BREAK_MS),
        recap: { xp: s.xp - sp.startXp, streak: marked.streak.days, long },
      },
    }
  }
  return { ...s, sprint: { ...sp, phase: 'idle', endsAt: 0 } }
}
