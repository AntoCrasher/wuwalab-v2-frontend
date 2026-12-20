import { pixel, type TableColumn } from '@/ui'
import { day, whole } from '../rotations/rotationFigures'
import type { Cast } from '../shared/cast'
import { teamColumns } from '../shared/teamColumns'
import { UnmigratedTags } from './UnmigratedTags'
import type { UnmigratedRow } from './unmigratedRows'

const figure = (
  key: string,
  header: string,
  text: (row: UnmigratedRow) => string,
): TableColumn<UnmigratedRow> => ({
  key,
  header,
  sortable: true,
  width: pixel(115),
  align: 'end',
  renderCell: (row) => <span className="lookup-mono">{text(row)}</span>,
})

const FIGURES = [
  figure('damage', 'Damage', (row) => whole(row.numbers?.totalDamage)),
  figure('dps', 'DPS', (row) => whole(row.numbers?.dps)),
  figure('frames', 'Frames', (row) => whole(row.numbers?.durationFrames)),
  figure('published', 'Published', (row) => day(row.publishedAt)),
  figure('updated', 'Updated', (row) => day(row.updatedAt)),
]

/** The Version 1 tab's columns: the team with its tags, then v1's figures and dates. */
export const unmigratedColumns = (cast: Cast, onOpen: (id: number) => void): TableColumn<UnmigratedRow>[] => [
  ...teamColumns<UnmigratedRow>(cast, onOpen, (row) => (
    <UnmigratedTags verified={row.verified} ported={row.ported} />
  )),
  ...FIGURES,
]
