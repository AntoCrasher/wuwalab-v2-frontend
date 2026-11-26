import './frameTable.css'
import { useState, type CSSProperties } from 'react'
import { sendJson } from '@/lib/api'
import type { CharacterFrames } from '@/lib/frameTypes'
import type { RosterCharacter } from '@/lib/rosterTypes'
import {
  Button,
  EmptyNote,
  SegmentedControl,
  SegmentedControlItem,
  TextInput,
  toastError,
  toastSuccess,
  useTerm,
} from '@/ui'
import { gridOf, type FrameView } from './frameColumns'
import type { FrameAdmin } from './frameAdmin'
import { FrameRow } from './FrameRow'
import { sectionsOf, type Section } from './frameSections'

/** v1's ledger heads; the class colors a head like its column. */
function heads(slots: number[]): [string, string][] {
  return [
    ['Name', 'fd-left fd-head-name'],
    ['Hits', ''],
    ['Frames', 'fd-head-frames'],
    ['Cancel', ''],
    ['Priority', ''],
    ['NoSwap', ''],
    ['TStop', 'fd-head-ts'],
    ['MStop', 'fd-head-ms'],
    ['Concerto', ''],
    ['Energy', ''],
    ['Off-Tune', ''],
    ...slots.map((slot): [string, string] => [`F${slot}`, '']),
    ['CD', ''],
    ['Genre', 'fd-center'],
  ]
}

/** v1's section row: its label and how many abilities it has. */
function SectionRows({
  section,
  view,
  admin,
}: {
  section: Section
  view: FrameView
  admin?: FrameAdmin | undefined
}) {
  const count = section.abilities.length
  return (
    <>
      <div className="fd-group">
        {section.label}
        <span className="fd-group-count">
          {count} {count === 1 ? 'ability' : 'abilities'}
        </span>
      </div>
      {section.abilities.map((ability) => (
        <FrameRow
          key={ability.abilityId}
          ability={ability}
          view={view}
          admin={admin}
          neighbors={section.abilities}
        />
      ))}
    </>
  )
}

type BarProps = {
  frames: CharacterFrames
  /** /admin/abilities: Resimulate all, then reload */
  onResimulated?: (() => void) | undefined
  query: string
  onQuery: (query: string) => void
  totals: boolean
  onTotals: (totals: boolean) => void
}

/** The filter, v1's on-cast / total switch, when the snapshot was taken, and in /admin/abilities Resimulate all. */
function FrameBar({ frames, onResimulated, query, onQuery, totals, onTotals }: BarProps) {
  const [busy, setBusy] = useState(false)
  function resimulate() {
    setBusy(true)
    sendJson<{ simulated: number }>('POST', '/api/admin/ability-page/resimulate', {})
      .then((done) => {
        toastSuccess(`Simulated ${done.simulated} abilities`)
        onResimulated?.()
      })
      .catch((failure: unknown) => toastError('Could not resimulate', failure))
      .finally(() => setBusy(false))
  }
  const when =
    frames.simulatedAt === null
      ? 'never simulated'
      : `simulated ${new Date(frames.simulatedAt).toLocaleString()}`
  return (
    <div className="fd-bar">
      <span className="fd-filter">
        <TextInput
          label="Filter abilities"
          isLabelHidden
          placeholder="Filter abilities..."
          value={query}
          hasClear
          onChange={onQuery}
        />
      </span>
      <SegmentedControl
        label="Concerto, Energy, Off-Tune and Forte: the on-cast grant only, or the total with every hit"
        size="md"
        value={totals ? 'total' : 'cast'}
        onChange={(value) => onTotals(value === 'total')}
      >
        <SegmentedControlItem value="cast" label="On-cast values" />
        <SegmentedControlItem value="total" label="Total values" />
      </SegmentedControl>
      <span className="wl-dim fd-when">{when} · 60 fps frames from the cast, with hitlag</span>
      {onResimulated !== undefined && (
        <Button
          variant="ghost"
          size="sm"
          label={busy ? 'Simulating…' : 'Resimulate all'}
          isDisabled={busy}
          onClick={resimulate}
        />
      )}
    </div>
  )
}

type Props = { frames: CharacterFrames; character: RosterCharacter; admin?: FrameAdmin }

/**
 * The character's frame data in v1's ledger: each ability as the engine played it (after its setup) when last
 * simulated, in v1's sections, a forte column per gauge the admin set. The public page never re-runs the engine;
 * with `admin` (/admin/abilities) each open ability has its settings, and the bar Resimulate all.
 */
export function FrameTable({ frames, character, admin }: Props) {
  const [query, setQuery] = useState('')
  const [totals, setTotals] = useState(false)
  const names = Object.fromEntries(frames.abilities.map((one) => [one.abilityId, one.name]))
  const view: FrameView = { slots: character.forteSlots, maxes: character.specialEnergyMax, totals, names }
  const bar = {
    frames,
    onResimulated: admin?.onChanged,
    query,
    onQuery: setQuery,
    totals,
    onTotals: setTotals,
  }
  // v1's marker hues: a time stop in the Intro color, a motion stop in the Heavy one
  const timeStop = useTerm('skill_genre', 4)?.color ?? 'var(--cyan)'
  const motionStop = useTerm('skill_genre', 1)?.color ?? '#e0a05a'
  const style = {
    '--fd-grid': gridOf(view.slots),
    '--fd-ts': timeStop,
    '--fd-ms': motionStop,
  } as CSSProperties
  return (
    <div className="fd-table" style={style}>
      <FrameBar {...bar} />
      {frames.abilities.length === 0 ? (
        <EmptyNote>No snapshot yet: Resimulate all on /admin/abilities.</EmptyNote>
      ) : (
        <>
          <div className="fd-grid fd-head">
            {heads(view.slots).map(([head, kind]) => (
              <span key={head} className={`fd-cell ${kind}`}>
                {head}
              </span>
            ))}
          </div>
          {sectionsOf(frames.abilities, query).map((section) => (
            <SectionRows key={section.label} section={section} view={view} admin={admin} />
          ))}
        </>
      )}
    </div>
  )
}
