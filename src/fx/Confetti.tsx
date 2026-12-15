import { useMemo, type CSSProperties } from 'react'
import { reducedMotion } from './motion'

const COLORS = ['#2f5bff', '#ffd23f', '#b6f04a', '#ff5a3c', '#c8b6ff', '#4cc3ff']

/** Square pixel confetti burst. Renders nothing under reduced motion. */
export function Confetti({ count = 48, seed = 1 }: { count?: number; seed?: number }) {
  const bits = useMemo(() => {
    let t = seed * 9301
    const rnd = () => (t = (t * 9301 + 49297) % 233280) / 233280
    return Array.from({ length: count }, (_, i) => ({
      i,
      left: rnd() * 100,
      dx: (rnd() - 0.5) * 240,
      delay: rnd() * 0.25,
      dur: 0.9 + rnd() * 0.8,
      size: 6 + Math.floor(rnd() * 3) * 3,
      color: COLORS[i % COLORS.length],
    }))
  }, [count, seed])
  if (reducedMotion()) return null
  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((b) => (
        <i
          key={b.i}
          style={
            {
              left: `${b.left}%`,
              width: b.size,
              height: b.size,
              background: b.color,
              '--dx': `${b.dx}px`,
              animationDelay: `${b.delay}s`,
              animationDuration: `${b.dur}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
