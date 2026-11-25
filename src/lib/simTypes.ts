export type SimRow = { name: string; notBefore: number | null }

export type SimCast = {
  row: number
  name: string
  skill: number | null
  start: number
  end: number
  naturalEnd: number
  ended: string
  chains: [number, number][]
  endSkill: number | null
  priority: [number, number][]
}

/**
 * One hit on the enemy. `sub`: the sub-row it goes under (a side skill's name), null for the row's own hits. `mv`: its
 * damage row's motion value in percent at the timeline's `skillLevel`; `type`: its damage type.
 */
export type SimHit = {
  at: number
  bullet: number
  damage: number
  row: number | null
  sub: string | null
  mv: number | null
  type: number | null
}
export type SimScale = { start: number; end: number; value: number }
export type SimSpanRow = { key: string; label: string; channel: number | null; spans: [number, number][] }
export type SimLogEvent = { frame: number; at: number; kind: string; detail: string }

export type SimTimeline = {
  fps: number
  end: number
  skillLevel: number
  casts: SimCast[]
  hits: SimHit[]
  scale: SimScale[]
  /** the time stop requests' windows (60 fps frames on the real clock): the game clock stops across each */
  stops: [number, number][]
  /** the absolute time stops' windows (motion stop: everyone else frozen), same clock */
  motionStops: [number, number][]
  buffs: SimSpanRow[]
  tags: SimSpanRow[]
  events: SimLogEvent[]
}

/** `label`: the English name (id and folder until one is set); `color`: the Character Editor's, null until set. */
export type SimCharacter = {
  id: number
  label: string
  color: string | null
  element: number
  icon: string | null
}

export const SIXTY = 60

/** The game clock (FlowTime, the challenge timer) at a real frame: real time less the time stops before it. */
export function gameFrame(frame: number, stops: [number, number][]): number {
  return frame - stops.reduce((sum, [start, end]) => sum + Math.max(0, Math.min(frame, end) - start), 0)
}

/** v1's time column: minutes:seconds:hundredths from 60 fps frames. */
export function clock(frame: number): string {
  const hundredths = Math.floor((frame / SIXTY) * 100 + 1e-6)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${Math.floor(hundredths / 6000)}:${pad(Math.floor(hundredths / 100) % 60)}:${pad(hundredths % 100)}`
}
