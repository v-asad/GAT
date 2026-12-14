export type PixelMap = readonly string[]
export type Palette = Readonly<Record<string, string>>

export interface Run {
  x: number
  y: number
  w: number
  color: string
}

/**
 * Converts a pixel map (one string per row, "." = transparent) into horizontal runs,
 * so a sprite renders as a few rects instead of one per pixel.
 */
export function toRuns(map: PixelMap, palette: Palette): Run[] {
  const runs: Run[] = []
  map.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const ch = row[x]
      if (ch === '.' || ch === ' ' || !(ch in palette)) {
        x++
        continue
      }
      let w = 1
      while (row[x + w] === ch) w++
      runs.push({ x, y, w, color: palette[ch] })
      x += w
    }
  })
  return runs
}

/** Returns a copy of the map with single pixels replaced: [row, col, char]. */
export function patch(
  map: PixelMap,
  edits: ReadonlyArray<readonly [number, number, string]>,
): string[] {
  const g = map.map((r) => r.split(''))
  for (const [r, c, v] of edits) if (g[r] && c < g[r].length) g[r][c] = v
  return g.map((r) => r.join(''))
}

export function size(map: PixelMap): { w: number; h: number } {
  return { w: Math.max(0, ...map.map((r) => r.length)), h: map.length }
}
