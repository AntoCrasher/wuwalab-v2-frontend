import type { SimCast, SimTimeline } from '@/lib/sim/simTypes'
import { frameText } from './cardFormat'

/** A line's mark on the bar: none, a tick (one frame) or a band (a window). */
export type Mark = 'chain' | 'endskill' | 'priority' | null

export type CastLine = { label: string; value: string; mark: Mark }

/** A tick on the bar, in frames from the cast's start. */
export type Tick = { mark: Exclude<Mark, null>; from: number; to: number }

/** The cast that took over the character the frame this one ended: what cut or replaced it. */
function nextOf(timeline: SimTimeline, cast: SimCast): SimCast | undefined {
  return timeline.casts.find(
    (one) => one !== cast && one.character === cast.character && Math.abs(one.start - cast.end) < 0.05,
  )
}

/** How the cast ended, in words, at its frame from the start. */
function endedText(timeline: SimTimeline, cast: SimCast): string {
  const at = frameText(cast.end - cast.start)
  const next = nextOf(timeline, cast)?.name
  switch (cast.ended) {
    case 'natural':
      return 'played out'
    case 'replaced':
      return next === undefined ? `replaced at ${at}` : `replaced by ${next} at ${at}`
    case 'swap':
      return `stopped by the swap at ${at}`
    case 'hidden':
      return `left the field at ${at}, after the swap`
    default:
      return next === undefined ? `cut at ${at}` : `cut at ${at} by ${next}`
  }
}

function windowText(from: number, to: number): string {
  return to - from < 0.05 ? `at ${frameText(from)}` : `${frameText(from)} – ${frameText(to)}`
}

/** The card's lines, every frame counted from the cast's start; the chain, EndSkill and priority ones only when there. */
export function castLines(timeline: SimTimeline, cast: SimCast): CastLine[] {
  const local = (frame: number) => frame - cast.start
  const played = local(cast.end)
  const full = local(cast.naturalEnd)
  return [
    {
      label: 'Played',
      value: cast.ended === 'natural' ? frameText(played) : `${frameText(played)} of ${frameText(full)}`,
      mark: null,
    },
    { label: 'Ended', value: endedText(timeline, cast), mark: null },
    ...cast.chains.map(([open, close]): CastLine => ({
      label: 'Next attack',
      value: windowText(local(open), local(close)),
      mark: 'chain',
    })),
    ...(cast.endSkill === null
      ? []
      : [{ label: 'EndSkill', value: frameText(local(cast.endSkill)), mark: 'endskill' } as CastLine]),
    ...cast.priority.map(([frame, value]): CastLine => ({
      label: `Priority ${value}`,
      value: `at ${frameText(local(frame))}`,
      mark: 'priority',
    })),
  ]
}

/** The bar's ticks, in frames from the cast's start. */
export function castTicks(cast: SimCast): Tick[] {
  const local = (frame: number) => frame - cast.start
  return [
    ...cast.chains.map(([open, close]): Tick => ({ mark: 'chain', from: local(open), to: local(close) })),
    ...(cast.endSkill === null
      ? []
      : [{ mark: 'endskill', from: local(cast.endSkill), to: local(cast.endSkill) } as Tick]),
    // the priority it starts with is on its first frame: no tick there, only its changes
    ...cast.priority
      .filter(([frame]) => local(frame) >= 0.05)
      .map(([frame]): Tick => ({ mark: 'priority', from: local(frame), to: local(frame) })),
  ]
}
