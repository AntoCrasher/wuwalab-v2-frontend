import {
  Badge,
  pixel,
  proportional,
  VerdictButtons,
  VerificationBadge,
  type TableColumn,
  type Verdicts,
} from '@/ui'
import { day, whole } from '../rotations/rotationFigures'
import { characterOf, type Cast } from '../shared/cast'
import { teamColumns } from '../shared/teamColumns'
import { dateOf, judgedOf, TABS, type VerificationRow, type VerificationTab } from './verificationTypes'

type Column = TableColumn<VerificationRow>

const shortLink = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '')

/** On Edited which of the two it is, on Declined whether it was unpublished since. */
const markColumn = (tab: VerificationTab): Column => ({
  key: 'mark',
  header: 'State',
  width: pixel(110),
  renderCell: (row) =>
    tab === 'edited' ? (
      <VerificationBadge state={row.verification.state} />
    ) : (
      <Badge variant="neutral" label={row.state === 'draft' ? 'unpublished' : row.state} />
    ),
})

const heldColumn = (cast: Cast): Column => ({
  key: 'held',
  header: 'Investment',
  width: pixel(140),
  renderCell: (row) => (
    <span className="verification-held">
      {row.members.map((one) => (
        <span key={one.character} style={{ color: characterOf(cast, one.character).color }}>
          S{one.sequence}R{one.refinement ?? 0}
        </span>
      ))}
    </span>
  ),
})

const FIGURES: Column[] = [
  {
    key: 'video',
    header: 'Video',
    width: proportional(1, { minWidth: 160 }),
    renderCell: ({ videoUrl }) =>
      videoUrl === null ? (
        <span className="wl-dim">—</span>
      ) : (
        <a className="verification-video-link" href={videoUrl} target="_blank" rel="noopener noreferrer">
          {shortLink(videoUrl)}
        </a>
      ),
  },
  {
    key: 'dps',
    header: 'DPS',
    sortable: true,
    width: pixel(90),
    align: 'end',
    renderCell: (row) => <span className="lookup-mono">{whole(row.publishedResult?.dps)}</span>,
  },
  {
    key: 'damage',
    header: 'Damage',
    sortable: true,
    width: pixel(110),
    align: 'end',
    renderCell: (row) => <span className="lookup-mono">{whole(row.publishedResult?.totalDamage)}</span>,
  },
]

const dateColumn = (tab: VerificationTab): Column => ({
  key: 'date',
  header: TABS.find((one) => one.key === tab)?.date ?? '',
  sortable: true,
  width: pixel(110),
  align: 'end',
  renderCell: (row) => <span className="wl-dim">{day(dateOf(tab, row))}</span>,
})

const verdictColumn = (verdicts: Verdicts): Column => ({
  key: 'actions',
  header: '',
  width: pixel(180),
  align: 'end',
  renderCell: (row) => (
    <span className="verification-verdicts">
      <VerdictButtons
        rotation={judgedOf(row)}
        verification={row.verification.state}
        published={row.state}
        verdicts={verdicts}
      />
    </span>
  ),
})

type Input = { tab: VerificationTab; cast: Cast; verdicts: Verdicts; onOpen: (id: number) => void }

/** The lookup's team columns, then what a verdict is about: the holdings, the video, the figures, the tab's date. */
export const verificationColumns = ({ tab, cast, verdicts, onOpen }: Input): Column[] => [
  ...teamColumns<VerificationRow>(cast, onOpen),
  ...(tab === 'edited' || tab === 'declined' ? [markColumn(tab)] : []),
  heldColumn(cast),
  ...FIGURES,
  dateColumn(tab),
  verdictColumn(verdicts),
]
