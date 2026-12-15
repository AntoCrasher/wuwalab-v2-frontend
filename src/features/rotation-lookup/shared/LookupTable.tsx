import type { MouseEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  EmptyNote,
  Table,
  useTableSelection,
  useTableSortable,
  type TableColumn,
  type TablePlugin,
} from '@/ui'
import { useRevealRows } from './useRevealRows'
import type { LookupSort } from './useLookupSort'

export type Picks = { has: (id: number) => boolean; toggle: (id: number) => void; all: () => void }

type Listed = { id: number; failures?: unknown[] } & Record<string, unknown>

/** A click anywhere on a row but on its controls opens its dialog; one with an error is tinted red. */
const openingRows = <Row extends Listed>(onOpen: (id: number) => void): TablePlugin<Row> => ({
  rowModel: 'flat',
  transformBodyRow: (props, row) => ({
    ...props,
    htmlProps: {
      ...props.htmlProps,
      className: `${props.htmlProps.className ?? ''} lookup-row ${(row.failures?.length ?? 0) > 0 ? 'lookup-failed' : ''}`,
      onClick: (event: MouseEvent<HTMLTableRowElement>) => {
        const on = event.target
        if (!(on instanceof Element && on.closest('a, button, input, label'))) {
          onOpen(row.id)
        }
      },
    },
  }),
})

type Props<Row extends Record<string, unknown>> = {
  rows: Row[]
  columns: TableColumn<Row>[]
  sort: LookupSort
  picks?: Picks
  /** opens a rotation's dialog */
  onOpen: (id: number) => void
}

const NO_PICKS: Picks = { has: () => false, toggle: () => undefined, all: () => undefined }

/** Every tab's table: sorted by its heads, drawn fifty rows at a time, with checkboxes where the tab picks rows. */
export function LookupTable<Row extends Listed>({ rows, columns, sort, picks, onOpen }: Props<Row>) {
  const [params] = useSearchParams()
  const reveal = useRevealRows(rows, params.toString())
  const sortable = useTableSortable<Row>({
    sort: [{ sortKey: sort.key, direction: sort.direction === 'asc' ? 'ascending' : 'descending' }],
    onSortChange: ([next]) => sort.click(next?.sortKey ?? sort.key),
  })
  const { has, toggle, all } = picks ?? NO_PICKS
  const count = rows.filter((row) => has(row.id)).length
  const selection = useTableSelection<Row>({
    getIsItemSelected: (row) => has(row.id),
    getIsAllSelected: () => count > 0 && count === rows.length,
    getIsIndeterminate: () => count > 0 && count < rows.length,
    getRowLabel: (row) => `rotation ${row.id}`,
    onSelectItem: ({ item }) => toggle(item.id),
    onSelectAll: all,
  })
  if (rows.length === 0) {
    return <EmptyNote>Nothing matches the filters.</EmptyNote>
  }
  return (
    <div className="lookup-table">
      <Table<Row>
        data={reveal.rows}
        columns={columns}
        idKey={(row) => String(row.id)}
        density="compact"
        hasHover
        textOverflow="truncate"
        plugins={{
          sort: sortable,
          opening: openingRows<Row>(onOpen),
          ...(picks === undefined ? {} : { selection }),
        }}
      />
      {reveal.more && (
        <div ref={reveal.marker} className="wl-dim lookup-more">
          Showing {reveal.rows.length} of {rows.length}
        </div>
      )}
    </div>
  )
}
