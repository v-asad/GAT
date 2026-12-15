import type { Sticker } from '../core/stickers'

/** 12×12 pixel badge outline, shared by every sticker; the glyph sits on top. */
const BADGE = [
  '...KKKKKK...',
  '..KFFFFFFK..',
  '.KFFFFFFFFK.',
  'KFFFFFFFFFFK',
  'KFFFFFFFFFFK',
  'KFFFFFFFFFFK',
  'KFFFFFFFFFFK',
  'KFFFFFFFFFFK',
  'KFFFFFFFFFFK',
  '.KFFFFFFFFK.',
  '..KFFFFFFK..',
  '...KKKKKK...',
]

/** A pixel sticker: octagon badge in the sticker colour with a pixel-font glyph. */
export function StickerArt({
  sticker,
  locked,
  size = 88,
}: {
  sticker: Sticker
  locked: boolean
  size?: number
}) {
  const fill = locked ? '#d9d6e6' : sticker.color
  const dark = ['#14121f', '#2f5bff', '#ff5a3c'].includes(fill)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      role="img"
      aria-label={locked ? `Locked sticker: ${sticker.hint}` : `Sticker: ${sticker.name}`}
    >
      {BADGE.flatMap((row, y) =>
        [...row].map((c, x) =>
          c === '.' ? null : (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={1}
              height={1}
              fill={c === 'K' ? '#14121f' : fill}
            />
          ),
        ),
      )}
      <text
        x="6"
        y="6.4"
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily="'Pixelify Sans', monospace"
        fontWeight="700"
        fontSize={sticker.glyph.length > 2 ? 3 : 4.2}
        fill={locked ? '#8d88a8' : dark ? '#ffffff' : '#14121f'}
      >
        {locked ? '?' : sticker.glyph}
      </text>
    </svg>
  )
}
