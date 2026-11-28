import type { Picked } from '@/lib/sim/simPick'
import type { SimTimeline } from '@/lib/sim/simTypes'
import { CastCard } from './CastCard'
import { HitCard } from './HitCard'
import { HoverCard } from './HoverCard'

type Props = {
  picked: Picked
  timeline: SimTimeline
  character: { label: string; color: string }
  x: number
  y: number
}

/** The card for what is under the pointer: hits, an ability box, or the rest (inputs, buffs, time scale). */
export function PickedCard({ picked, timeline, character, x, y }: Props) {
  if (picked.kind === 'hit') {
    return <HitCard hits={picked.hits} timeline={timeline} character={character} x={x} y={y} />
  }
  if (picked.kind === 'cast') {
    return <CastCard cast={picked.cast} timeline={timeline} character={character} x={x} y={y} />
  }
  return <HoverCard picked={picked} character={character} x={x} y={y} />
}
