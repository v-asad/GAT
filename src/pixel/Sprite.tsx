import { size as dims, toRuns, type Palette, type PixelMap } from './sprite-engine'

interface Props {
  map: PixelMap
  palette: Palette
  /** Rendered size in CSS pixels (width). Height keeps the aspect ratio. */
  size?: number
  title?: string
  className?: string
}

export function Sprite({ map, palette, size = 48, title, className }: Props) {
  const { w, h } = dims(map)
  const runs = toRuns(map, palette)
  return (
    <svg
      className={className}
      width={size}
      height={(size * h) / Math.max(w, 1)}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {runs.map((r) => (
        <rect
          key={`${r.x}-${r.y}`}
          x={r.x}
          y={r.y}
          width={r.w + 0.02}
          height={1.02}
          fill={r.color}
        />
      ))}
    </svg>
  )
}
