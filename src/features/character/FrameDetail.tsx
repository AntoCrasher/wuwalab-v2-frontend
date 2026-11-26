import './frameDetail.css'
import { useState } from 'react'
import type { AbilityFrames } from '@/lib/frameTypes'
import type { FrameView } from './frameColumns'
import { AbilityAdmin } from './AbilityAdmin'
import type { FrameAdmin } from './frameAdmin'
import { FrameHits } from './FrameHits'
import { frames, span, spans } from './frameFormat'
import { FrameTimeline } from './FrameTimeline'
import type { TlHover } from './timelinePoints'

/** The priority it starts at, then each change: 6 → 0 at 34f. */
function priorities(ability: AbilityFrames): string {
  const changes = (ability.summary?.priority ?? []).map(([at, value]) => `${value} at ${frames(at)}`)
  return [String(ability.startPriority), ...changes].join(' → ')
}

/** The run's timing: chain windows, EndSkill and end, priority, no-swap windows, the stops, hitlag. */
function Timing({ ability, names }: { ability: AbilityFrames; names: Record<number, string> }) {
  const summary = ability.summary
  const setup = (ability.page?.setup ?? []).map((id) => names[id] ?? `#${id}`)
  if (summary === undefined) {
    return null
  }
  const stops = (list: [number, number][]) => (list.length === 0 ? '—' : list.map(span).join(', '))
  return (
    <div className="fd-meta">
      <span>
        <span className="fd-meta-key">Chain</span>
        {spans(summary.chains)}
      </span>
      <span>
        <span className="fd-meta-key">EndSkill</span>
        {frames(summary.endSkill)}
      </span>
      <span>
        <span className="fd-meta-key">End</span>
        {frames(summary.end)}
      </span>
      <span>
        <span className="fd-meta-key">Priority</span>
        {priorities(ability)}
      </span>
      <span>
        <span className="fd-meta-key">No swap</span>
        {spans(summary.noSwap)}
      </span>
      <span>
        <span className="fd-meta-key">Time stops</span>
        {stops(summary.timeStops)}
      </span>
      <span>
        <span className="fd-meta-key">Motion stops</span>
        {stops(summary.motionStops)}
      </span>
      {setup.length > 0 && (
        <span>
          <span className="fd-meta-key">Simulated after</span>
          {setup.join(', ')}
        </span>
      )}
    </div>
  )
}

/** An open ability: in /admin/abilities its settings first, then its timing on one line, v1's frame track, then the hit table; the two share the pointer. */
type Props = {
  ability: AbilityFrames
  view: FrameView
  admin?: FrameAdmin | undefined
  neighbors: AbilityFrames[]
}

export function FrameDetail({ ability, view, admin, neighbors }: Props) {
  const [hover, setHover] = useState<TlHover>(null)
  const hits = ability.hits ?? []
  return (
    <div className="fd-detail">
      {admin !== undefined && <AbilityAdmin ability={ability} neighbors={neighbors} admin={admin} />}
      <Timing ability={ability} names={view.names} />
      <FrameTimeline ability={ability} hover={hover} onHover={setHover} />
      {hits.length > 0 && <FrameHits hits={hits} view={view} hover={hover} onHover={setHover} />}
    </div>
  )
}
