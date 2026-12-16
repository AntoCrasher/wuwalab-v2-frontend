import { pixel, type TableColumn } from '@/ui'
import type { LookupRow } from '../lookupTypes'
import { ActionButton } from '../rotations/ActionButton'
import type { RotationActions } from '../rotations/useRotationActions'
import type { Cast } from '../shared/cast'
import { StandingTags } from '../shared/StandingTags'
import { teamColumns } from '../shared/teamColumns'
import { FindingLines, type FindingCell } from './FindingCells'

const FIGURES: [FindingCell, string, number][] = [
  ['stored', 'Stored', 120],
  ['now', 'Now', 120],
  ['change', 'Change', 100],
  ['frames', 'Time', 80],
  ['checked', 'Checked', 150],
]

export const outdatedColumns = (
  cast: Cast,
  actions: RotationActions,
  onOpen: (id: number) => void,
): TableColumn<LookupRow>[] => [
  ...teamColumns<LookupRow>(cast, onOpen, (row) => <StandingTags row={row} />),
  {
    key: 'copy',
    header: 'Copy',
    width: pixel(90),
    renderCell: (row) => <FindingLines row={row} cell="copy" />,
  },
  ...FIGURES.map(([key, header, width]): TableColumn<LookupRow> => ({
    key,
    header,
    sortable: true,
    width: pixel(width),
    align: 'end',
    renderCell: (row) => <FindingLines row={row} cell={key} />,
  })),
  {
    key: 'actions',
    header: '',
    width: pixel(210),
    align: 'end',
    renderCell: (row) => (
      <span className="outdated-actions">
        <ActionButton kind="check" row={row} actions={actions} />
        <ActionButton kind="recalculate" row={row} actions={actions} />
      </span>
    ),
  },
]
