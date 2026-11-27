import { useState } from 'react'
import type { SimLogEvent } from '@/lib/sim/simTypes'
import { Chip, Table, pixel, proportional, type TableColumn } from '@/ui'
import { frames } from '../simFormat'

type Row = SimLogEvent & { id: number } & Record<string, unknown>

function toggled(set: ReadonlySet<string>, kind: string): ReadonlySet<string> {
  const next = new Set(set)
  if (!next.delete(kind)) {
    next.add(kind)
  }
  return next
}

const COLUMNS: TableColumn<Row>[] = [
  {
    key: 'at',
    header: '60 fps',
    width: pixel(90),
    align: 'end',
    renderCell: (event) => <span className="wl-mono">{frames(Number(event.at.toFixed(2)))}</span>,
  },
  {
    key: 'frame',
    header: 'Engine frame',
    width: pixel(110),
    align: 'end',
    renderCell: (event) => <span className="wl-mono wl-dim">{event.frame}</span>,
  },
  {
    key: 'kind',
    header: 'Event',
    width: pixel(120),
    renderCell: (event) => <span className="wl-mono">{event.kind}</span>,
  },
  {
    key: 'detail',
    header: 'Detail',
    width: proportional(1),
    renderCell: (event) => <span className="wl-mono">{event.detail}</span>,
  },
]

export function EventLog({ events }: { events: SimLogEvent[] }) {
  const kinds = [...new Set(events.map((event) => event.kind))]
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set(['tag']))
  const rows: Row[] = events.map((event, id) => ({ ...event, id })).filter((event) => !hidden.has(event.kind))

  return (
    <div className="sim-log">
      <div className="wl-bar sim-kinds">
        {kinds.map((kind) => (
          <Chip
            key={kind}
            label={kind}
            isOn={!hidden.has(kind)}
            onToggle={() => setHidden((current) => toggled(current, kind))}
          />
        ))}
      </div>
      <Table<Row> data={rows} columns={COLUMNS} idKey="id" density="compact" hasHover />
    </div>
  )
}
