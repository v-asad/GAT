export type DuckEvent =
  | { type: 'correct' }
  | { type: 'wrong' }
  | { type: 'combo'; n: number }
  | { type: 'combo-break' }
  | { type: 'timer'; minutesLeft: number }
  | { type: 'levelup'; version: string }
  | { type: 'squash' }
  | { type: 'unlock' }

type Listener = (e: DuckEvent) => void
const listeners = new Set<Listener>()

/** Tiny event bus so any screen can make the duck react without wiring props. */
export const duckBus = {
  emit(e: DuckEvent) {
    listeners.forEach((l) => l(e))
  },
  on(l: Listener) {
    listeners.add(l)
    return () => {
      listeners.delete(l)
    }
  },
}
