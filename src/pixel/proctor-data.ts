import { patch, type Palette, type PixelMap } from './sprite-engine'

export type ProctorMood = 'idle' | 'hurt' | 'defeated' | 'smug'

export const PROCTOR_PALETTE: Palette = {
  K: '#14121f', // outline, cap, frown
  S: '#f2c79b', // skin
  W: '#ffffff', // glasses
  R: '#ff5a3c', // glaring eyes, tie
  G: '#5b5870', // suit
  B: '#c98b4b', // clipboard
  P: '#fffdf7', // paper
  Y: '#ffd23f', // tassel
}

const BASE: PixelMap = [
  '....KKKKKKKK....',
  '..KKKKKKKKKKKKY.',
  '.....KKKKKK...Y.',
  '....KSSSSSSK..Y.',
  '...KSSSSSSSSK...',
  '...KWWWKKWWWK...',
  '...KWRWKKWRWK...',
  '...KSSSSSSSSK...',
  '...KSSKKKKSSK...',
  '....KSSSSSSK....',
  '...GGGGPPGGGG...',
  '..GGGGGRRGGGGBB.',
  '.GGGGGGRRGGGBPPB',
  '.GGGGGGRRGGGBPPB',
  '.GGGGGGGGGGGBPPB',
  '.GG.GGGGGGG.BBB.',
]

const EDITS: Record<ProctorMood, ReadonlyArray<readonly [number, number, string]>> = {
  idle: [],
  // squinting eyes
  hurt: [
    [5, 5, 'K'],
    [5, 10, 'K'],
    [6, 5, 'K'],
    [6, 10, 'K'],
  ],
  // X eyes and an open mouth
  defeated: [
    [5, 4, 'R'],
    [5, 6, 'R'],
    [6, 5, 'R'],
    [5, 9, 'R'],
    [5, 11, 'R'],
    [6, 10, 'R'],
    [8, 6, 'S'],
    [8, 9, 'S'],
    [9, 7, 'K'],
    [9, 8, 'K'],
  ],
  // smirk
  smug: [
    [8, 6, 'S'],
    [8, 9, 'K'],
    [7, 10, 'K'],
  ],
}

export function proctorMap(mood: ProctorMood): string[] {
  return patch(BASE, EDITS[mood])
}
