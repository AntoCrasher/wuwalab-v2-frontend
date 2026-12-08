import { useState } from 'react'
import type { AbilityFrames } from '@/lib/frameTypes'
import { Badge, TermBadge, Tooltip } from '@/ui'
import { tone as termTone } from '@/lib/terms'
import {
  cancelOf,
  forte,
  noSwapEnd,
  resource,
  shownOf,
  stopTotals,
  totalFramesOf,
  toughnessColumn,
  toughnessOf,
  type ForteValue,
  type FrameView,
} from './frameColumns'
import type { FrameAdmin } from './frameAdmin'
import { FrameDetail } from './FrameDetail'
import { frames, spans, units } from './frameFormat'
import { genreOf, JUMP_ID } from './frameSections'

/** A resource change: dim at zero, red when it takes, else in its column's color. */
function Amount({ value, tone }: { value: number; tone: string }) {
  const kind = value === 0 ? 'fd-dim' : value < 0 ? 'fd-neg' : tone
  return (
    <span className={`fd-cell fd-num ${kind}`}>{`${value < 0 ? '−' : ''}${units(Math.abs(value))}`}</span>
  )
}

/** A forte gauge: a change like any resource, or `→ value` in its own color where a buff set the gauge. */
function Forte({ gauge }: { gauge: ForteValue }) {
  if (!gauge.set) {
    return <Amount value={gauge.value} tone="fd-forte" />
  }
  return (
    <Tooltip content={`Ends at ${units(gauge.value)}: a buff sets this gauge`} hasHoverIndication={false}>
      <span className="fd-cell fd-num fd-set">{`→ ${units(gauge.value)}`}</span>
    </Tooltip>
  )
}

/** A frame count: dim at zero. */
function Frames({ value, tone = '' }: { value: number; tone?: string }) {
  return <span className={`fd-cell fd-num ${value === 0 ? 'fd-dim' : tone}`}>{frames(value)}</span>
}

/** v1's stop chip beside the name: `Motion stop 4–51F`, the start left out when it is the cast. */
function StopChip({ kind, span, color }: { kind: string; span: [number, number]; color: string }) {
  const start = Math.round(span[0])
  const end = Math.round(span[1])
  return <Badge label={`${kind} ${start > 0 ? `${start}–` : ''}${end}F`} style={termTone(color)} />
}

/** The sim's variant colors (cancelDrop.css), so a variant reads the same on both pages. */
const VARIANT_COLORS: Record<string, string> = { spread: '#e8919f', snip: '#d9485c', hold: '#efe6dc' }

/** The variant this entry was played as (its key tapped again, or held), in the stop chips' styling. */
function VariantChip({ variant }: { variant: string }) {
  return <Badge label={variant} style={termTone(VARIANT_COLORS[variant] ?? 'var(--text-muted)')} />
}

/** The abilities played before this one's run, in order (set in /admin/abilities). */
function setupOf(ability: AbilityFrames, names: Record<number, string>): string[] {
  return (ability.page?.setup ?? []).map((id) => names[id] ?? `#${id}`)
}

/** /admin/abilities only: the name, and under it what the run was simulated after. */
function AdminName({ name, setup }: { name: string; setup: string[] }) {
  return (
    <span className="fd-name-stack">
      <span className="fd-name-text">{name}</span>
      <span className="fd-setup">
        <span className="fd-setup-key">After</span>
        {setup.join(' → ')}
      </span>
    </span>
  )
}

/** The priority it casts with: what it needs over the playing ability's to cancel it. */
function Priority({ ability }: { ability: AbilityFrames }) {
  return <span className="fd-cell fd-num fd-priority">{ability.startPriority}</span>
}

/** Hits through CD: the numbers of a simulated ability. */
function Numbers({ ability, view }: { ability: AbilityFrames; view: FrameView }) {
  const summary = ability.summary
  if (summary === undefined) {
    return <span className="fd-cell fd-error">{ability.error ?? 'not simulated'}</span>
  }
  const stops = stopTotals(ability)
  const open = totalFramesOf(ability)
  return (
    <>
      <span className="fd-cell fd-num">{(ability.hits ?? []).length}</span>
      <span className="fd-cell fd-num fd-strong">
        <Tooltip
          content={`chain ${spans(summary.chains)} · EndSkill ${frames(summary.endSkill)} · end ${frames(summary.end)}`}
        >
          <span>{frames(open)}</span>
        </Tooltip>
      </span>
      <Frames value={cancelOf(ability)} />
      <Priority ability={ability} />
      <Frames value={noSwapEnd(ability)} />
      <Frames value={stops.time} tone="fd-ts" />
      <Frames value={stops.motion} tone="fd-ms" />
      <Amount value={resource(ability, 'concerto', view.totals)} tone="fd-concerto" />
      <Amount value={resource(ability, 'energy', view.totals)} tone="fd-energy" />
      <Amount value={resource(ability, 'offTune', view.totals)} tone="fd-offtune" />
      {toughnessColumn(view) && <Amount value={toughnessOf(ability)} tone="fd-toughness" />}
      {view.slots.map((slot) => (
        <Forte key={slot} gauge={forte(ability, slot, view)} />
      ))}
      <span className={`fd-cell fd-num ${ability.cooldown > 0 ? '' : 'fd-dim'}`}>
        {ability.cooldown > 0 ? frames(ability.cooldown * 60) : '—'}
      </span>
    </>
  )
}

/**
 * One ability in v1's ledger columns: hits, where its chain opens (v1's total frames), the no-swap end, the
 * stops' frames, the resources (on-cast, or with every hit), CD and genre. Opens to the full detail.
 */
type RowProps = {
  ability: AbilityFrames
  view: FrameView
  admin?: FrameAdmin | undefined
  neighbors: AbilityFrames[]
}

export function FrameRow({ ability, view, admin, neighbors }: RowProps) {
  const [open, setOpen] = useState(false)
  const shown = shownOf(ability, view)
  const setup = admin === undefined ? [] : setupOf(ability, view.names)
  const kind = ['fd-row', open ? 'is-open' : '', ability.page?.hidden === true ? 'is-hidden' : '']
    .filter(Boolean)
    .join(' ')
  return (
    <div className={kind}>
      <button type="button" className="fd-grid fd-line" onClick={() => setOpen((was) => !was)}>
        <span className="fd-cell fd-name">
          <span className="fd-chevron">▸</span>
          {setup.length === 0 ? (
            <span className="fd-name-text">{ability.name}</span>
          ) : (
            <AdminName name={ability.name} setup={setup} />
          )}
          {ability.page?.hidden === true && <span className="fd-after">hidden</span>}
          {ability.variant !== undefined && <VariantChip variant={ability.variant} />}
          {ability.summary?.timeStops.map((one, index) => (
            <StopChip key={`t${index}`} kind="Time stop" span={one} color="var(--fd-ts)" />
          ))}
          {ability.summary?.motionStops.map((one, index) => (
            <StopChip key={`m${index}`} kind="Motion stop" span={one} color="var(--fd-ms)" />
          ))}
        </span>
        <Numbers ability={shown} view={view} />
        <span className="fd-cell fd-genre">
          {ability.abilityId === JUMP_ID ? (
            <Badge label="Jump" />
          ) : (
            <TermBadge list="skill_genre" id={genreOf(ability)} />
          )}
        </span>
      </button>
      {open && (ability.summary !== undefined || admin !== undefined) && (
        <FrameDetail ability={shown} view={view} admin={admin} neighbors={neighbors} />
      )}
    </div>
  )
}
