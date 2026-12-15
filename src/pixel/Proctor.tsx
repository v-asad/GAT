import { Sprite } from './Sprite'
import { PROCTOR_PALETTE, proctorMap, type ProctorMood } from './proctor-data'

const LABEL: Record<ProctorMood, string> = {
  idle: 'The Proctor, glaring',
  hurt: 'The Proctor, taking damage',
  defeated: 'The Proctor, defeated',
  smug: 'The Proctor, smirking',
}

export function Proctor({ mood = 'idle', size = 96 }: { mood?: ProctorMood; size?: number }) {
  return <Sprite map={proctorMap(mood)} palette={PROCTOR_PALETTE} size={size} title={LABEL[mood]} />
}
