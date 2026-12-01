import type { Picked } from '@/lib/sim/simPick'
import type { SimTimeline } from '@/lib/sim/simTypes'
import { CastCard } from './CastCard'
import { HitCard } from './HitCard'
import type { LaneSlot } from '@/lib/sim/simLayout'
import { HealCard } from './HealCard'
import { HoverCard } from './HoverCard'
import { StatusCard } from './StatusCard'

type Props = {
  picked: Picked
  timeline: SimTimeline
  slots: LaneSlot[]
  character: { label: string; color: string }
  x: number
  y: number
}

/** The card for what is under the pointer: hits, an ability box, the MISC row's statuses, or the rest (inputs, buffs, time scale). */
export function PickedCard({ picked, timeline, slots, character, x, y }: Props) {
  if (picked.kind === 'hit') {
    return <HitCard hits={picked.hits} timeline={timeline} character={character} x={x} y={y} />
  }
  if (picked.kind === 'cast') {
    return <CastCard cast={picked.cast} timeline={timeline} character={character} x={x} y={y} />
  }
  if (picked.kind === 'status') {
    return (
      <StatusCard frame={picked.frame} events={picked.events} timeline={timeline} slots={slots} x={x} y={y} />
    )
  }
  if (picked.kind === 'heal') {
    return <HealCard frame={picked.frame} heals={picked.heals} slots={slots} x={x} y={y} />
  }
  return <HoverCard picked={picked} character={character} x={x} y={y} />
}
