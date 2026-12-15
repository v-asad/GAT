import { useEffect, useState } from 'react'
import { registerSW } from './pwa'
import { Button } from './ui'

/** Offers to reload when a new release has been downloaded in the background. */
export function UpdatePrompt() {
  const [apply, setApply] = useState<(() => void) | null>(null)
  useEffect(() => registerSW((fn) => setApply(() => fn)), [])
  if (!apply) return null
  return (
    <div className="update" role="status">
      <span>New release downloaded.</span>
      <Button size="sm" variant="xp" onClick={apply}>
        Reload to update
      </Button>
    </div>
  )
}
