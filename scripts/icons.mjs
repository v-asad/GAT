// Renders the pixel duck into PNG app icons (no dependencies: raw PNG via zlib).
import { writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

const DUCK = [
  '....YYYY....',
  '...YYYYYY...',
  '...YYKYYYOO.',
  '...YYYYYYOOO',
  '....YYYYOO..',
  '.YY.YYYYY...',
  'YYYYYYYYYYY.',
  'YYYYYYYYYYYY',
  'YYYYWYYYYYYY',
  '.YYYYWWYYYY.',
  '..YYYYYYYY..',
  '....OO.OO...',
]
const PAL = { Y: [255, 210, 63], W: [240, 180, 0], O: [255, 138, 31], K: [20, 18, 31] }
const BG = [47, 91, 255]

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc = (buf) => {
  let c = 0xffffffff
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type), data])
  const c = Buffer.alloc(4)
  c.writeUInt32BE(crc(td))
  return Buffer.concat([len, td, c])
}

/** size px; the duck fills `fill` of the icon (maskable icons need a safe zone). */
function png(size, fill) {
  const grid = 12
  const px = Math.floor((size * fill) / grid)
  const off = Math.floor((size - px * grid) / 2)
  const rows = []
  for (let y = 0; y < size; y++) {
    const row = Buffer.alloc(1 + size * 3)
    for (let x = 0; x < size; x++) {
      const gx = Math.floor((x - off) / px)
      const gy = Math.floor((y - off) / px)
      const ch = gx >= 0 && gy >= 0 && gx < grid && gy < grid ? DUCK[gy][gx] : '.'
      const [r, g, b] = PAL[ch] ?? BG
      row.set([r, g, b], 1 + x * 3)
    }
    rows.push(row)
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 2 // RGB
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(Buffer.concat(rows))),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

writeFileSync('public/icon-192.png', png(192, 0.75))
writeFileSync('public/icon-512.png', png(512, 0.75))
writeFileSync('public/icon-maskable-512.png', png(512, 0.6))
writeFileSync('public/apple-touch-icon.png', png(180, 0.7))
console.log('icons written')
