import type { ReactNode } from 'react'
import { authorsText } from '@/lib/authors'
import { CharacterThumb, Link, pixel, proportional, type TableColumn } from '@/ui'
import type { ListedRow } from '../lookupTypes'
import { ownerText, teamOf, teamText, type Cast } from './cast'
import { InfoCell } from './InfoCell'
import { StateTag } from './StandingTags'
import type { Sorters } from './useLookupSort'

const simLink = (id: number) => `/sim/${id}`

const peopleColumns = <Row extends ListedRow>(): TableColumn<Row>[] => [
  {
    key: 'author',
    header: 'Author',
    sortable: true,
    width: pixel(160),
    renderCell: (row) => <span className="lookup-author">{authorsText(row.authors) || '—'}</span>,
  },
  {
    key: 'by',
    header: 'Calced by',
    sortable: true,
    width: pixel(160),
    renderCell: (row) => <span className="lookup-person">{ownerText(row)}</span>,
  },
]

/** The columns every tab starts with: the portraits and id (both open the sim), the team (opens its dialog), its authors, and who calced it. `tags`: beside the info. */
export function teamColumns<Row extends ListedRow>(
  cast: Cast,
  onOpen: (id: number) => void,
  tags: (row: Row) => ReactNode = (row) => <StateTag row={row} />,
): TableColumn<Row>[] {
  return [
    {
      key: 'team',
      header: 'Team',
      sortable: true,
      width: pixel(124),
      renderCell: (row) => (
        <Link href={simLink(row.id)} aria-label={`Open rotation ${row.id}`}>
          <span className="lookup-team">
            {teamOf(row, cast).map((one) => (
              <CharacterThumb key={one.id} character={one} className="lookup-thumb" />
            ))}
          </span>
        </Link>
      ),
    },
    {
      key: 'id',
      header: 'ID',
      sortable: true,
      width: pixel(64),
      renderCell: (row) => (
        <Link href={simLink(row.id)} className="wl-mono-dim">
          #{row.id}
        </Link>
      ),
    },
    {
      key: 'info',
      header: 'Info',
      width: proportional(1, { minWidth: 240 }),
      renderCell: (row) => <InfoCell row={row} cast={cast} onOpen={onOpen} tags={tags(row)} />,
    },
    ...peopleColumns<Row>(),
  ]
}

export const teamSorters = (cast: Cast): Sorters<ListedRow> => ({
  id: { first: 'asc', value: (row) => row.id },
  team: { first: 'asc', value: (row) => teamText(row, cast) },
  author: { first: 'asc', value: (row) => authorsText(row.authors) || null },
  by: { first: 'asc', value: (row) => row.owner?.displayName ?? null },
})
