import { useState } from 'react'
import { Pagination, Table, type TableColumn } from '@/ui'
import { Section } from './Section'

type Row = { id: number; team: string; calcer: string; damage: number }

const ROWS: Row[] = [
  { id: 2, team: 'Hiyuki · Lucilla · Chisa', calcer: 'Atyro', damage: 10351431 },
  { id: 3, team: 'Cartethyia · Ciaccona · Chisa', calcer: 'pigeon', damage: 8593858 },
  { id: 6, team: 'Aemeath · Denia · Chisa', calcer: 'Meap', damage: 12408453 },
]
const COLUMNS: TableColumn<Row>[] = [
  { key: 'team', header: 'Team' },
  { key: 'calcer', header: 'Calced by' },
  {
    key: 'damage',
    header: 'Damage',
    align: 'end',
    renderCell: (row) => row.damage.toLocaleString('en-US'),
  },
]
const PAGES = 12

export function TableSection() {
  const [page, setPage] = useState(1)
  return (
    <Section
      title="Table"
      note="Ledger density: compact rows, hairline dividers, no boxes. A long list turns pages under it."
    >
      <Table<Row> data={ROWS} columns={COLUMNS} idKey="id" density="compact" hasHover />
      <Pagination page={page} totalPages={PAGES} onChange={setPage} size="sm" />
    </Section>
  )
}
