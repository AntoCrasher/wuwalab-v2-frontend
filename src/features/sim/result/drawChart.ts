/** A hit on the chart: its game frame, damage and its owner's color. */
export type DamageEvent = { t: number; d: number; color: string }

const HEIGHT = 88
const PAD = { left: 44, bottom: 16, top: 4, right: 6 }
const BAR = 3
const SIXTY = 60
const GRID = 'rgba(255,255,255,0.05)'
const AXIS = 'rgba(255,255,255,0.10)'
const LABEL = 'rgba(255,255,255,0.28)'

const short = (value: number) =>
  value >= 1e6
    ? `${(value / 1e6).toFixed(1)}M`
    : value >= 1e3
      ? `${(value / 1e3).toFixed(0)}k`
      : String(Math.round(value))

/** seconds between the time marks: v1's 30 on a two-minute run, closer on a short one */
const step = (seconds: number) => (seconds > 60 ? 30 : seconds > 20 ? 10 : 5)

type Box = { width: number; height: number; span: number; most: number }

function grid(ctx: CanvasRenderingContext2D, box: Box) {
  const seconds = box.span / SIXTY
  const x = (frames: number) => PAD.left + (frames / box.span) * box.width
  ctx.strokeStyle = GRID
  ctx.lineWidth = 1
  for (let line = 1; line <= 3; line++) {
    const y = PAD.top + box.height * (1 - line / 4)
    ctx.beginPath()
    ctx.moveTo(PAD.left, y)
    ctx.lineTo(PAD.left + box.width, y)
    ctx.stroke()
  }
  for (let at = step(seconds); at < seconds; at += step(seconds)) {
    ctx.beginPath()
    ctx.moveTo(x(at * SIXTY), PAD.top)
    ctx.lineTo(x(at * SIXTY), PAD.top + box.height)
    ctx.stroke()
  }
  ctx.strokeStyle = AXIS
  ctx.beginPath()
  ctx.moveTo(PAD.left, PAD.top)
  ctx.lineTo(PAD.left, PAD.top + box.height)
  ctx.lineTo(PAD.left + box.width, PAD.top + box.height)
  ctx.stroke()
}

function labels(ctx: CanvasRenderingContext2D, box: Box) {
  const seconds = box.span / SIXTY
  ctx.fillStyle = LABEL
  ctx.font = '9px monospace'
  ctx.textAlign = 'center'
  for (let at = 0; at <= seconds; at += step(seconds)) {
    ctx.fillText(`${at}s`, PAD.left + ((at * SIXTY) / box.span) * box.width, PAD.top + box.height + 12)
  }
  ctx.textAlign = 'right'
  ctx.fillText(short(box.most), PAD.left - 3, PAD.top + 8)
  ctx.fillText('0', PAD.left - 3, PAD.top + box.height)
}

/**
 * v1's damage over time (sim/damageChart.js): one bar per frame that dealt damage, the hits of that frame stacked
 * bottom up in the order given, over the run's length in game frames.
 */
export function drawDamageChart(canvas: HTMLCanvasElement, events: DamageEvent[], frames: number) {
  const ctx = canvas.getContext('2d')
  const width = canvas.parentElement?.clientWidth ?? 0
  if (!ctx || width === 0) return
  const ratio = window.devicePixelRatio || 1
  canvas.width = Math.round(width * ratio)
  canvas.height = Math.round(HEIGHT * ratio)
  canvas.style.height = `${HEIGHT}px`
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  ctx.clearRect(0, 0, width, HEIGHT)
  if (events.length === 0) return

  const byFrame = new Map<number, DamageEvent[]>()
  for (const event of events) {
    byFrame.set(event.t, [...(byFrame.get(event.t) ?? []), event])
  }
  const sums = [...byFrame.values()].map((list) => list.reduce((sum, event) => sum + event.d, 0))
  const box: Box = {
    width: width - PAD.left - PAD.right,
    height: HEIGHT - PAD.bottom - PAD.top,
    span: frames || Math.max(...events.map((event) => event.t)) || 1,
    most: Math.max(...sums),
  }
  grid(ctx, box)
  for (const [frame, list] of byFrame) {
    const x = PAD.left + (frame / box.span) * box.width
    let top = PAD.top + box.height
    for (const event of list) {
      const height = Math.max(1, (event.d / box.most) * box.height)
      ctx.fillStyle = event.color
      ctx.fillRect(x - BAR / 2, top - height, BAR, height)
      top -= height
    }
  }
  labels(ctx, box)
}
