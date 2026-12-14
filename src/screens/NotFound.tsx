import { href } from '../app/router'
import { Duck } from '../pixel/Duck'
import { Card } from '../ui'

export function NotFound() {
  return (
    <Card tone="lg" className="placeholder">
      <Duck mood="dead" size={96} />
      <h1>404: route not found</h1>
      <p>The duck searched everywhere. This page does not exist.</p>
      <a className="btn" href={href('home')}>
        Back to home
      </a>
    </Card>
  )
}
