import type { DuckMood } from '../pixel/duck-data'
import type { DuckEvent } from './bus'

const LINES: Record<DuckEvent['type'], string[]> = {
  correct: [
    'Green build!',
    'Tests pass. Nice.',
    'LGTM 👍',
    'Clean merge.',
    'Quack yes!',
    'Shipped.',
  ],
  wrong: [
    'Bug filed. We fix it later.',
    'Red build. Read the explanation.',
    'Classic off-by-one.',
    "That's a trap they love.",
    'Rubber-duck it with me.',
    'No XP lost. Keep going.',
  ],
  combo: ['On fire!', 'Combo! XP multiplied.', 'Streak mode engaged.', 'Unstoppable.'],
  'combo-break': ['Combo dropped. Reset and go.', 'Streak broke. Shake it off.'],
  timer: ['Five minutes left! Answer the blanks.', 'Clock is ticking. Guess smart.'],
  levelup: ['New release shipped!', 'Version bump!', 'Promoted!'],
  squash: ['Bug squashed! +25', 'Bounty claimed.', 'One less bug in prod.'],
  unlock: ['New suite unlocked.', 'Access granted.'],
}

const MOOD: Record<DuckEvent['type'], DuckMood> = {
  correct: 'happy',
  wrong: 'sweat',
  combo: 'star',
  'combo-break': 'dead',
  timer: 'sweat',
  levelup: 'star',
  squash: 'cool',
  unlock: 'happy',
}

/** A line and mood for an event. `pick` is injectable for tests. */
export function reactTo(
  e: DuckEvent,
  pick: (n: number) => number = (n) => Math.floor(Math.random() * n),
): { mood: DuckMood; line: string } {
  const pool = LINES[e.type]
  let line = pool[pick(pool.length)]
  if (e.type === 'combo') line = `${e.n} in a row! ${line}`
  if (e.type === 'levelup') line = `v${e.version}! ${line}`
  return { mood: MOOD[e.type], line }
}
