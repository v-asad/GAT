import { Sprite } from './Sprite'
import { DUCK_PALETTE, duckMap, type DuckMood } from './duck-data'

const LABEL: Record<DuckMood, string> = {
  idle: 'Quack the duck',
  happy: 'Quack the duck, happy',
  sweat: 'Quack the duck, sweating',
  dead: 'Quack the duck, knocked out',
  star: 'Quack the duck, starry-eyed',
  cool: 'Quack the duck, wearing sunglasses',
}

export function Duck({ mood = 'idle', size = 64 }: { mood?: DuckMood; size?: number }) {
  return <Sprite map={duckMap(mood)} palette={DUCK_PALETTE} size={size} title={LABEL[mood]} />
}
