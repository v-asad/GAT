import { useEffect } from 'react'
import { useStore } from '../core/store'
import { duckBus, type DuckEvent } from './bus'
import { play, type Sfx } from './sound'

const FOR: Partial<Record<DuckEvent['type'], Sfx>> = {
  correct: 'coin',
  wrong: 'wrong',
  'combo-break': 'wrong',
  combo: 'combo',
  levelup: 'levelup',
  squash: 'squash',
  unlock: 'coin',
}

/** Plays sounds for duck events and button clicks, only when sound is on in settings. */
export function SoundFx() {
  const on = useStore((s) => s.settings.sound)
  useEffect(() => {
    if (!on) return
    const off = duckBus.on((e) => {
      const sfx = FOR[e.type]
      if (sfx) play(sfx)
    })
    const click = (e: PointerEvent) => {
      if (e.target instanceof Element && e.target.closest('.btn, .navlink, .pal'))
        play('click', 0.04)
    }
    window.addEventListener('pointerdown', click)
    return () => {
      off()
      window.removeEventListener('pointerdown', click)
    }
  }, [on])
  return null
}
