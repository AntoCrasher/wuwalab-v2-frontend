import './frameTable.css'
import { type CSSProperties } from 'react'
import { useUrlFlag, useUrlParam } from '@/ui'
import type { CharacterFrames } from '@/lib/frameTypes'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { Chip, EmptyNote, SegmentedControl, SegmentedControlItem, TextInput, useTerm } from '@/ui'
import { gridOf, toughnessColumn, type FrameView, type HitSwitches } from './frameColumns'
import type { FrameAdmin } from './frameAdmin'
import { FrameRow } from './FrameRow'
import { ResimulateAll } from './ResimulateAll'
import { useFrameMode } from './frameMode'
import { sectionsOf, type Section } from './frameSections'

/** v1's ledger heads; the class colors a head like its column. */
function heads(slots: number[], toughness: boolean): [string, string][] {
  return [
    ['Name', 'fd-left fd-head-name'],
    ['Hits', ''],
    ['Frames', 'fd-head-frames'],
    ['Cancel', ''],
    ['Priority', 'fd-head-priority'],
    ['NoSwap', 'fd-head-ns'],
    ['TStop', 'fd-head-ts'],
    ['MStop', 'fd-head-ms'],
    ['Concerto', ''],
    ['Energy', ''],
    ['Off-Tune', ''],
    ...(toughness ? [['Toughness', ''] as [string, string]] : []),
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
          key={`${ability.abilityId}${ability.variant ?? ''}`}
          ability={ability}
          view={view}
          admin={admin}
          neighbors={section.abilities}
        />
      ))}
    </>
  )
}

/** The Resonance Mode the abilities are played in; only for a character that has modes. */
function ModeSwitch({ frames }: { frames: CharacterFrames }) {
  const [, setMode] = useFrameMode()
  const modes = frames.modes ?? []
  if (modes.length < 2) {
    return null
  }
  return (
    <SegmentedControl
      label="The Resonance Mode the abilities are played in"
      size="md"
      value={String(frames.mode ?? 1)}
      onChange={setMode}
    >
      {modes.map((mode) => (
        <SegmentedControlItem key={mode.index} value={String(mode.index)} label={mode.short} />
      ))}
    </SegmentedControl>
  )
}

/** v1's switch: Concerto, Energy, Off-Tune and Forte as the on-cast grant, or with every hit. */
function ValuesSwitch({ totals, onTotals }: { totals: boolean; onTotals: (totals: boolean) => void }) {
  return (
    <SegmentedControl
      label="Concerto, Energy, Off-Tune and Forte: the on-cast grant only, or the total with every hit"
      size="md"
      value={totals ? 'total' : 'cast'}
      onChange={(value) => onTotals(value === 'total')}
    >
      <SegmentedControlItem value="cast" label="On-cast values" />
      <SegmentedControlItem value="total" label="Total values" />
    </SegmentedControl>
  )
}

type BarProps = {
  frames: CharacterFrames
  /** /admin/abilities: Resimulate all, one ability at a time */
  admin?: FrameAdmin | undefined
  query: string
  onQuery: (query: string) => void
  totals: boolean
  onTotals: (totals: boolean) => void
  toughness: boolean
  onToughness: (toughness: boolean) => void
}

/** The filter, v1's on-cast / total switch, when the snapshot was taken, and in /admin/abilities Resimulate all. */
function FrameBar({ frames, admin, query, onQuery, totals, onTotals, toughness, onToughness }: BarProps) {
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
      <ModeSwitch frames={frames} />
      <ValuesSwitch totals={totals} onTotals={onTotals} />
      <Chip
        label="Toughness"
        tooltip="Show the Toughness columns"
        isOn={toughness}
        onToggle={() => onToughness(!toughness)}
      />
      <span className="wl-dim fd-when">{when} · 60 fps frames from the cast, with hitlag</span>
      {admin !== undefined && <ResimulateAll admin={admin} />}
    </div>
  )
}

/** A full stop's hue: a time stop with the same motion stop. */
const FULL_STOP = '#a78bfa'

/** The grid's columns, and v1's marker hues: a time stop in the Intro color, a motion stop in the Heavy one. */
function useTableStyle(view: FrameView): CSSProperties {
  const timeStop = useTerm('skill_genre', 4)?.color ?? 'var(--cyan)'
  const motionStop = useTerm('skill_genre', 1)?.color ?? '#e0a05a'
  return {
    '--fd-grid': gridOf(view.slots, toughnessColumn(view)),
    '--fd-ts': timeStop,
    '--fd-ms': motionStop,
    '--fd-fs': FULL_STOP,
  } as CSSProperties
}

type Props = {
  frames: CharacterFrames
  /** the gauges its forte columns are for (an echo's table has none) */
  character: Pick<RosterCharacter, 'forteSlots' | 'specialEnergyMax'>
  admin?: FrameAdmin
  /** what an empty table says; the character page's by default */
  emptyNote?: string
  /** the admin pages: each hit row's Lands and JCC switches */
  hitSwitches?: HitSwitches
}

/**
 * The character's frame data in v1's ledger: each ability as the engine played it (after its setup) when last
 * simulated, in v1's sections, a forte column per gauge the admin set. The public page never re-runs the engine;
 * with `admin` (/admin/abilities) each open ability has its settings, and the bar Resimulate all.
 */
export function FrameTable({ frames, character, admin, emptyNote, hitSwitches }: Props) {
  const [query, setQuery] = useUrlParam<string>('q', '')
  const [totals, setTotals] = useUrlFlag('totals')
  const [toughness, setToughness] = useUrlFlag('toughness')
  const names = Object.fromEntries(frames.abilities.map((one) => [one.abilityId, one.name]))
  const view: FrameView = {
    slots: character.forteSlots,
    maxes: character.specialEnergyMax,
    totals,
    toughness,
    names,
    hitSwitches,
  }
  const bar = {
    frames,
    admin,
    query,
    onQuery: setQuery,
    totals,
    onTotals: setTotals,
    toughness,
    onToughness: setToughness,
  }
  const style = useTableStyle(view)
  return (
    <div className="fd-table" style={style}>
      <FrameBar {...bar} />
      {frames.abilities.length === 0 ? (
        <EmptyNote>{emptyNote ?? 'No snapshot yet: Resimulate all on /admin/abilities.'}</EmptyNote>
      ) : (
        <>
          <div className="fd-grid fd-head">
            {heads(view.slots, toughnessColumn(view)).map(([head, kind]) => (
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
