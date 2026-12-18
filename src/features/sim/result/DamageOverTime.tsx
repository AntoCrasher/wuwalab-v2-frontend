import { useEffect, useMemo, useRef } from 'react'
import { statusTint } from '@/lib/sim/statusColors'
import { gameFrame, type SimHit, type SimTimeline } from '@/lib/sim/simTypes'
import { findTerm, type TermList } from '@/lib/terms'
import { useTerms } from '@/ui'
import type { Member } from '../simTeam'
import { drawDamageChart, type DamageEvent } from './drawChart'
import { MISC_COLOR } from './resultColumns'

const HURT = 'hurt'
const OWN = 'own'

/** A Misc hit's color: its negative status's, else its damage type's (Tune Break, Tune Rupture), else Misc's. */
function miscColor(hit: SimHit, lists: TermList[]): string {
  if (hit.status !== undefined) {
    return statusTint(hit.status, findTerm(lists, 'damage_subtype', hit.status)?.color)
  }
  return (hit.type === null ? null : findTerm(lists, 'damage_type', hit.type))?.color ?? MISC_COLOR
}

/** Each damaging hit on the game clock, in its owner's color (one no member owns: its status's or type's). */
function eventsOf(timeline: SimTimeline, team: Member[], average: boolean, lists: TermList[]): DamageEvent[] {
  const out: DamageEvent[] = []
  for (const hit of timeline.hits) {
    const damage = hit.dmg?.kind === HURT ? ((average ? hit.dmg.average : hit.dmg.crit) ?? 0) : 0
    if (damage <= 0) continue
    const owner =
      (hit.credit ?? OWN) === OWN ? team.find((member) => member.id === (hit.owner ?? hit.character)) : null
    out.push({
      t: Math.round(hit.game ?? gameFrame(hit.at, timeline.stops)),
      d: damage,
      color: owner?.color ?? miscColor(hit, lists),
    })
  }
  return out
}

/** v1's Damage over time: drawn again whenever its box changes width (the panel is hidden under another tab). */
type Props = { timeline: SimTimeline; team: Member[]; average: boolean }

export function DamageOverTime({ timeline, team, average }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { lists } = useTerms()
  const events = useMemo(() => eventsOf(timeline, team, average, lists), [timeline, team, average, lists])
  const frames = timeline.result.durationFrames

  useEffect(() => {
    const node = canvas.current
    const box = node?.parentElement
    if (!node || !box) return
    const draw = () => drawDamageChart(node, events, frames)
    draw()
    const sizes = new ResizeObserver(draw)
    sizes.observe(box)
    return () => sizes.disconnect()
  }, [events, frames])

  if (events.length === 0) return null
  return (
    <div className="sim-block-chart">
      <div className="sim-chart-title">Damage over time</div>
      <canvas ref={canvas} className="sim-chart-canvas" />
    </div>
  )
}
