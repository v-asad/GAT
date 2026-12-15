import { useEffect, useRef, useState } from 'react'
import { comboMultiplier } from '../core/xp'

/** Shows the current combo and multiplier, with a glitch effect when a combo breaks. */
export function ComboMeter({ combo }: { combo: number }) {
  const prev = useRef(combo)
  const [broke, setBroke] = useState<number | null>(null)
  useEffect(() => {
    const was = prev.current
    prev.current = combo
    if (combo === 0 && was >= 3) {
      setBroke(was)
      const t = setTimeout(() => setBroke(null), 900)
      return () => clearTimeout(t)
    }
    if (combo > 0) setBroke(null)
  }, [combo])
  const mult = comboMultiplier(combo)
  if (broke !== null)
    return (
      <span className="combo combo--broke" role="status" data-text={`COMBO BROKEN ×${broke}`}>
        COMBO BROKEN ×{broke}
      </span>
    )
  if (combo < 2) return null
  return (
    <span
      className="combo"
      data-tier={mult}
      role="status"
      aria-label={`Combo ${combo}, ${mult}x XP`}
    >
      🔥 {combo} in a row{mult > 1 && <b> · {mult}× XP</b>}
    </span>
  )
}
