import { useState } from 'react'
import type { AbilityFrames } from '@/lib/frameTypes'
import { CancelHits } from './CancelHits'
import { frames, span, spans } from '../frames/frameFormat'
import { FrameTimeline, type TlMark } from '../frames/FrameTimeline'
import type { TlHover } from '../frames/timelinePoints'
import '../frames/frameDetail.css'

/** The priority it casts with, then each change: 6 → 2 at 39f. */
function priorities(ability: AbilityFrames): string {
  const changes = (ability.summary?.priority ?? []).map(([at, value]) => `${value} at ${frames(at)}`)
  return [String(ability.startPriority), ...changes].join(' → ')
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <span>
      <span className="fd-meta-key">{label}</span>
      {value}
    </span>
  )
}

/** What a cancel weighs: priority, the earliest cancel losing no hit, the windows and stops. */
function Facts({ ability }: { ability: AbilityFrames }) {
  const summary = ability.summary
  if (summary === undefined) {
    return <div className="fd-meta fd-error">{ability.error ?? 'not simulated'}</div>
  }
  const stops = (list: [number, number][]) => (list.length === 0 ? '—' : list.map(span).join(', '))
  return (
    <div className="fd-meta">
      <Fact label="Priority" value={priorities(ability)} />
      <Fact label="Earliest cancel" value={frames(summary.cancel ?? 0)} />
      <Fact label="Chain" value={spans(summary.chains)} />
      <Fact label="EndSkill" value={frames(summary.endSkill)} />
      <Fact label="End" value={frames(summary.end)} />
      <Fact label="No swap" value={spans(summary.noSwap)} />
      <Fact label="Time stops" value={stops(summary.timeStops)} />
      <Fact label="Motion stops" value={stops(summary.motionStops)} />
    </div>
  )
}

/** The track's extra marks: each priority change and the earliest cancel. */
function marksOf(ability: AbilityFrames): TlMark[] {
  const summary = ability.summary
  const changes = (summary?.priority ?? []).map(([at, value]) => ({
    frame: at,
    kind: 'priority',
    label: `P${value}`,
  }))
  return [...changes, { frame: summary?.cancel ?? 0, kind: 'cancel', label: 'Cancel' }]
}

/** An open ability in the cancel editor: its cancel data, the frame track, and its hit list with the commits. */
export function CancelDetail({ ability }: { ability: AbilityFrames }) {
  const [hover, setHover] = useState<TlHover>(null)
  return (
    <div className="fd-detail">
      <Facts ability={ability} />
      {ability.summary !== undefined && (
        <FrameTimeline ability={ability} hover={hover} onHover={setHover} marks={marksOf(ability)} />
      )}
      <CancelHits ability={ability} hover={hover} onHover={setHover} />
    </div>
  )
}
