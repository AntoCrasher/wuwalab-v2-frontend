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

export type SimHit = { at: number; bullet: number; damage: number; row: number | null }
export type SimScale = { start: number; end: number; value: number }
export type SimSpanRow = { key: string; label: string; channel: number | null; spans: [number, number][] }
export type SimLogEvent = { frame: number; at: number; kind: string; detail: string }

export type SimTimeline = {
  fps: number
  end: number
  casts: SimCast[]
  hits: SimHit[]
  scale: SimScale[]
  buffs: SimSpanRow[]
  tags: SimSpanRow[]
  events: SimLogEvent[]
}

/** `label`: the English name (id and folder until one is set); `color`: the Character Editor's, null until set. */
export type SimCharacter = { id: number; label: string; color: string | null; element: number }

export const SIXTY = 60

/** v1's time column: minutes:seconds:hundredths from 60 fps frames. */
export function clock(frame: number): string {
  const hundredths = Math.floor((frame / SIXTY) * 100 + 1e-6)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${Math.floor(hundredths / 6000)}:${pad(Math.floor(hundredths / 100) % 60)}:${pad(hundredths % 100)}`
}
