/**
 * v1's freeze hatch (timeline.js motion stop), drawn so every line is the same width: a 45° line every 6 px as a
 * staircase of whole device pixels, not an anti-aliased stroke, which comes out thick and thin by where it falls.
 * The sim's canvas and the frame data track both use it.
 */
export const HATCH_SPACING = 6
export const FREEZE_FILL = 'rgba(16, 18, 24, 0.30)'
export const FREEZE_LINE = 'rgba(230, 236, 250, 0.32)'

export type HatchTile = { canvas: HTMLCanvasElement; ratio: number }

const tiles = new Map<string, HatchTile>()

/** The tile in device pixels for the screen's ratio: one line through it, joining the next tile's. */
export function hatchTile(color: string): HatchTile | null {
  const ratio = window.devicePixelRatio || 1
  const key = `${color}@${ratio}`
  const known = tiles.get(key)
  if (known !== undefined) {
    return known
  }
  const size = Math.max(2, Math.round(HATCH_SPACING * ratio))
  const width = Math.max(1, Math.round(ratio))
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx === null) {
    return null
  }
  ctx.fillStyle = color
  for (let x = 0; x < size; x += 1) {
    for (let k = 0; k < width; k += 1) {
      ctx.fillRect(x, (size - 1 - x + k) % size, 1, 1)
    }
  }
  const tile = { canvas, ratio }
  tiles.set(key, tile)
  return tile
}

/** The tile as a canvas pattern, mapped back to one device pixel per tile pixel under a `ratio`-scaled transform. */
export function hatchPattern(ctx: CanvasRenderingContext2D, color: string): CanvasPattern | string {
  const tile = hatchTile(color)
  const pattern = tile === null ? null : ctx.createPattern(tile.canvas, 'repeat')
  if (tile === null || pattern === null) {
    return color
  }
  pattern.setTransform(new DOMMatrix().scale(1 / tile.ratio))
  return pattern
}

/** The tile as a CSS background: the hatch over the veil, sized so a tile pixel is a device pixel. */
export function hatchStyle(
  color = FREEZE_LINE,
  veil = FREEZE_FILL,
): { backgroundImage: string; backgroundSize: string; backgroundColor: string } {
  const tile = hatchTile(color)
  if (tile === null) {
    return { backgroundImage: 'none', backgroundSize: 'auto', backgroundColor: veil }
  }
  const size = `${tile.canvas.width / tile.ratio}px`
  return {
    backgroundImage: `url(${tile.canvas.toDataURL()})`,
    backgroundSize: `${size} ${size}`,
    backgroundColor: veil,
  }
}
