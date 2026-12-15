import type { ReactNode } from 'react'
import { pixel, type TableColumn } from '@/ui'
import type { LookupRow } from '../lookupTypes'
import { characterOf, type Cast } from '../shared/cast'
import { teamColumns } from '../shared/teamColumns'
import { DamageCell } from './DamageCell'
import { EnergyCell } from './EnergyCell'
import { RollsCell } from './RollsCell'
import { RotationButtons } from './RotationButtons'
import { day, mostRolls, whole, type View } from './rotationFigures'
import type { RotationActions } from './useRotationActions'

type Column = TableColumn<LookupRow>

const figure = (key: string, header: string, width: number, cell: (row: LookupRow) => ReactNode): Column => ({
  key,
  header,
  sortable: true,
  width: pixel(width),
  align: 'end',
  renderCell: cell,
})

const FIGURES: Column[] = [
  figure('rows', 'Rows', 70, (row) => row.rowCount),
  figure('damage', 'Damage', 120, (row) => <DamageCell row={row} />),
  figure('dps', 'DPS', 90, (row) => <span className="lookup-mono">{whole(row.result?.dps)}</span>),
  figure('frames', 'Frames', 80, (row) => (
    <span className="lookup-mono">{whole(row.result?.durationFrames)}</span>
  )),
  figure('created', 'Created', 110, (row) => <span className="wl-dim">{day(row.createdAt)}</span>),
  figure('published', 'Published', 110, (row) => <span className="wl-dim">{day(row.publishedAt)}</span>),
  figure('updated', 'Updated', 110, (row) => <span className="wl-dim">{day(row.updatedAt)}</span>),
]

const SLOTS = [0, 1, 2]

const energyColumns = (cast: Cast): Column[] => [
  ...SLOTS.map((slot): Column => ({
    key: `slot${slot}`,
    header: `Slot ${slot + 1}`,
    width: pixel(170),
    renderCell: (row) => {
      const id = row.characters[slot]
      return (
        <EnergyCell
          member={id === undefined ? undefined : characterOf(cast, id)}
          energy={row.energy?.find((one) => one.character === id)}
        />
      )
    },
  })),
  figure('rolls', 'Most rolls', 100, (row) => <RollsCell rolls={mostRolls(row)} />),
]

/** The Rotations tab's columns: the team, the view's figures, then the row's actions. */
export const rotationsColumns = (
  cast: Cast,
  view: View,
  actions: RotationActions,
  onOpen: (id: number) => void,
): Column[] => [
  ...teamColumns<LookupRow>(cast, onOpen),
  ...(view === 'energy' ? energyColumns(cast) : FIGURES),
  {
    key: 'actions',
    header: '',
    width: pixel(310),
    align: 'end',
    renderCell: (row) => <RotationButtons row={row} actions={actions} />,
  },
]
