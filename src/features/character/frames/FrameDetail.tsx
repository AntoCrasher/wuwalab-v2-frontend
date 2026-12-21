import './frameDetail.css'
import { useState } from 'react'
import { useUrlParam } from '@/ui'
import { allHits, jccSpans } from '@/lib/frameHits'
import type { AbilityFrames } from '@/lib/frameTypes'
import { Tab, TabList } from '@/ui'
import type { FrameView } from './frameColumns'
import { AbilityAdmin } from '../AbilityAdmin'
import type { FrameAdmin } from './frameAdmin'
import { FrameNotifies } from './FrameNotifies'
import { FrameHits } from './FrameHits'
import { frames, span, spans } from './frameFormat'
import { FrameTimeline } from './FrameTimeline'
import type { TlHover } from './timelinePoints'

/** The priority it starts at, then each change: 6 → 0 at 34f. A step that sets the value it already has is left out. */
function priorities(ability: AbilityFrames): string {
  const steps = ability.summary?.priority ?? []
  const changes = steps
    .filter(([, value], index) => value !== (steps[index - 1]?.[1] ?? ability.startPriority))
    .map(([at, value]) => `${value} at ${frames(at)}`)
  return [String(ability.startPriority), ...changes].join(' → ')
}

/** A fact's values in its column's color; the arrows, commas and a priority's "at" frame stay plain. */
function Toned({ text, tone }: { text: string; tone: string }) {
  const parts = text.split(/( → |, | at [\d.]+f)/)
  return (
    <>
      {parts.map((part, at) =>
        at % 2 === 1 || part === '—' ? (
          part
        ) : (
          <span key={at} className={tone}>
            {part}
          </span>
        ),
      )}
    </>
  )
}

/** The frame the next attack picked on /admin/abilities began; none picked: nothing. */
function NextAttack({ at }: { at: number | null }) {
  if (at === null) {
    return null
  }
  return (
    <span>
      <span className="fd-meta-key">Next attack</span>
      {frames(at)}
    </span>
  )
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
      <NextAttack at={summary.next ?? null} />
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
        <Toned text={priorities(ability)} tone="fd-priority" />
      </span>
      <span>
        <span className="fd-meta-key">No swap</span>
        <Toned text={spans(summary.noSwap)} tone="fd-ns" />
      </span>
      <span>
        <span className="fd-meta-key">Time stops</span>
        <Toned text={stops(summary.timeStops)} tone="fd-ts" />
      </span>
      <span>
        <span className="fd-meta-key">Motion stops</span>
        <Toned text={stops(summary.motionStops)} tone="fd-ms" />
      </span>
      {setup.length > 0 && (
        <span>
          <span className="fd-meta-key">Simulated after</span>
          {/* the last one played before it: the ones before that only lead up to it */}
          {setup.at(-1)}
        </span>
      )}
    </div>
  )
}

/**
 * An open ability: in /admin/abilities its settings first, then its timing on one line, v1's frame track, then the hit
 * table (the track and it share the pointer), or with resource changes outside the hits, v1's Hits / Notifies tabs.
 */
type Props = {
  ability: AbilityFrames
  view: FrameView
  admin?: FrameAdmin | undefined
  neighbors: AbilityFrames[]
}

type DetailTab = 'hits' | 'notifies'

/** v1's tab strip, only when the ability has notifies: Hits and Notifies with their counts. */
function Tabs({
  hits,
  listed,
  notifies,
  tab,
  onTab,
}: {
  hits: number
  /** the hit table has rows */
  listed: boolean
  notifies: number
  tab: DetailTab
  onTab: (tab: DetailTab) => void
}) {
  const count = (value: number) => <span className="wl-chip-n">{value}</span>
  return (
    <div className="fd-tabs">
      <TabList value={tab} onChange={(next) => onTab(next as DetailTab)} size="sm" hasDivider={false}>
        {listed && <Tab value="hits" label="Hits" endContent={count(hits)} />}
        <Tab value="notifies" label="Notifies" endContent={count(notifies)} />
      </TabList>
    </div>
  )
}

export function FrameDetail({ ability, view, admin, neighbors }: Props) {
  const [hover, setHover] = useState<TlHover>(null)
  const hits = ability.hits ?? []
  // the admin pages list the hits switched off by hand too, and the touches with a JCC window and no damage
  const listed = view.hitSwitches === undefined ? hits : allHits(ability)
  const count = listed.filter((hit) => hit.noDamage !== true).length
  const changes = ability.changes ?? []
  const [tab, setTab] = useUrlParam<DetailTab>('detail', listed.length > 0 ? 'hits' : 'notifies', [
    'hits',
    'notifies',
  ])
  const shown = changes.length === 0 ? 'hits' : tab
  return (
    <div className="fd-detail">
      {admin !== undefined && <AbilityAdmin ability={ability} neighbors={neighbors} admin={admin} />}
      <Timing ability={ability} names={view.names} />
      <FrameTimeline
        ability={ability}
        hover={hover}
        onHover={setHover}
        jcc={view.hitSwitches?.jcc === undefined ? undefined : jccSpans(ability)}
        marks={listed
          .filter((hit) => hit.swapAfter === true)
          .map((hit) => ({ frame: hit.at, kind: 'swap', label: 'Swap' }))}
      />
      {changes.length > 0 && (
        <Tabs hits={count} listed={listed.length > 0} notifies={changes.length} tab={shown} onTab={setTab} />
      )}
      {shown === 'hits' && listed.length > 0 && (
        <FrameHits ability={ability} hits={listed} view={view} hover={hover} onHover={setHover} />
      )}
      {shown === 'notifies' && <FrameNotifies changes={changes} view={view} />}
    </div>
  )
}
