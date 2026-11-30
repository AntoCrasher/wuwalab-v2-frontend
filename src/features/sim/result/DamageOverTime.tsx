import { useEffect, useMemo, useRef } from 'react'
import { gameFrame, type SimTimeline } from '@/lib/sim/simTypes'
import type { Member } from '../simTeam'
import { drawDamageChart, type DamageEvent } from './drawChart'
import { MISC_COLOR } from './resultColumns'

const HURT = 'hurt'
const OWN = 'own'

/** Each damaging hit on the game clock, in its owner's color (Misc's for one no member owns). */
function eventsOf(timeline: SimTimeline, team: Member[], average: boolean): DamageEvent[] {
  const out: DamageEvent[] = []
  for (const hit of timeline.hits) {
    const damage = hit.dmg?.kind === HURT ? ((average ? hit.dmg.average : hit.dmg.crit) ?? 0) : 0
    if (damage <= 0) continue
    const owner =
      (hit.credit ?? OWN) === OWN ? team.find((member) => member.id === (hit.owner ?? hit.character)) : null
    out.push({
      t: Math.round(hit.game ?? gameFrame(hit.at, timeline.stops)),
      d: damage,
      color: owner?.color ?? MISC_COLOR,
    })
  }
  return out
}

/** v1's Damage over time: drawn again whenever its box changes width (the panel is hidden under another tab). */
type Props = { timeline: SimTimeline; team: Member[]; average: boolean }

export function DamageOverTime({ timeline, team, average }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const events = useMemo(() => eventsOf(timeline, team, average), [timeline, team, average])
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
