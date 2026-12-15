import { useEffect, useRef, useState } from 'react'
import { useStore } from '../core/store'
import { reducedMotion } from './motion'
import './fx.css'

interface Float {
  id: number
  xp: number
  x: number
  y: number
}

/**
 * Watches total XP and floats "+N XP" from the last place the learner tapped or clicked
 * (the answer they picked). Respects reduced motion by skipping the animation entirely.
 */
export function XpFloats() {
  const xp = useStore((s) => s.xp)
  const prev = useRef(xp)
  const point = useRef({ x: 0, y: 0 })
  const seq = useRef(0)
  const [floats, setFloats] = useState<Float[]>([])

  useEffect(() => {
    const on = (e: PointerEvent) => (point.current = { x: e.clientX, y: e.clientY })
    window.addEventListener('pointerdown', on, true)
    return () => window.removeEventListener('pointerdown', on, true)
  }, [])

  useEffect(() => {
    const gain = xp - prev.current
    prev.current = xp
    if (gain <= 0 || reducedMotion()) return
    const p = point.current.x
      ? point.current
      : { x: window.innerWidth / 2, y: window.innerHeight / 3 }
    const f = { id: ++seq.current, xp: gain, ...p }
    setFloats((fs) => [...fs, f])
    const t = setTimeout(() => setFloats((fs) => fs.filter((x) => x.id !== f.id)), 1100)
    return () => clearTimeout(t)
  }, [xp])

  return (
    <div className="fx-layer" aria-hidden="true">
      {floats.map((f) => (
        <span key={f.id} className="xp-float" style={{ left: f.x, top: f.y }}>
          +{f.xp} XP
        </span>
      ))}
    </div>
  )
}
