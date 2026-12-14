import { patch, type Palette, type PixelMap } from './sprite-engine'

export type DuckMood = 'idle' | 'happy' | 'sweat' | 'dead' | 'star' | 'cool'

export const DUCK_PALETTE: Palette = {
  Y: '#ffd23f', // body
  W: '#f0b400', // wing shade
  O: '#ff8a1f', // beak and feet
  K: '#14121f', // eye and outline details
  B: '#4cc3ff', // sweat
  R: '#ff5a3c', // x eyes
  S: '#2f5bff', // stars
  P: '#ffffff', // shine
}

const BASE: PixelMap = [
  '....YYYY....',
  '...YYYYYY...',
  '...YYKYYYOO.',
  '...YYYYYYOOO',
  '....YYYYOO..',
  '.YY.YYYYY...',
  'YYYYYYYYYYY.',
  'YYYYYYYYYYYY',
  'YYYYWYYYYYYY',
  '.YYYYWWYYYY.',
  '..YYYYYYYY..',
  '....OO.OO...',
]

const EDITS: Record<DuckMood, ReadonlyArray<readonly [number, number, string]>> = {
  idle: [],
  // ^ eye
  happy: [
    [2, 5, 'Y'],
    [1, 5, 'K'],
    [2, 4, 'K'],
    [2, 6, 'K'],
  ],
  // sweat drops beside the head
  sweat: [
    [1, 2, 'B'],
    [2, 2, 'B'],
    [3, 1, 'B'],
  ],
  // X eye
  dead: [
    [2, 5, 'R'],
    [1, 4, 'R'],
    [3, 6, 'R'],
    [1, 6, 'R'],
    [3, 4, 'R'],
  ],
  // star eye and sparkles
  star: [
    [2, 5, 'S'],
    [1, 5, 'S'],
    [3, 5, 'S'],
    [2, 4, 'S'],
    [2, 6, 'S'],
    [0, 1, 'S'],
    [0, 10, 'S'],
    [1, 11, 'S'],
  ],
  // sunglasses
  cool: [
    [2, 3, 'K'],
    [2, 4, 'K'],
    [2, 5, 'K'],
    [2, 6, 'K'],
    [2, 7, 'K'],
    [3, 4, 'K'],
    [3, 6, 'K'],
  ],
}

export const DUCK_MOODS = Object.keys(EDITS) as DuckMood[]

export function duckMap(mood: DuckMood): string[] {
  return patch(BASE, EDITS[mood])
}
