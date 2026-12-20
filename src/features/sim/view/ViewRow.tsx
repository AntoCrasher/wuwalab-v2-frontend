import { showRowOnTimeline } from '../timeline/shownRow'
import { playedVariant } from '../table/countShown'
import { memo, type CSSProperties } from 'react'
import { rowFull, rowLabel, variantOf, versionOf } from '@/lib/sim/rowNames'
import type { SimRow } from '@/lib/sim/simTypes'
import { CancelTag } from '@/ui'
import { ForteCell } from '../table/ForteCell'
import { HitsCell } from '../table/HitsCell'
import { ResourceCells } from '../table/ResourceCells'
import { jumpVariant } from '../table/jumpShown'
import type { RowData } from '../table/rowData'
import { rowClass } from '../table/rowLook'
import { RowNotes } from '../table/RowNotes'
import { RowTiming } from '../table/RowTiming'
import { ViewExit } from './ViewExit'

function Skill({ row, data, label }: { row: SimRow; data: RowData; label: string }) {
  const played = data.casts.find((cast) => typeof cast.ability === 'number')?.ability
  const version = versionOf(data.member.names, played)
  const variant = playedVariant(data.casts) ?? variantOf(data.member.names, row) ?? jumpVariant(row, data)
  return (
    <div className="rot-td rot-col-skill rot-view-skill">
      <span className="rot-view-name">{label}</span>
      {version !== '' && <span className="rot-view-version">({version})</span>}
      {variant !== null && (
        <span className="rot-skill-version">
          <CancelTag type={variant} />
        </span>
      )}
    </div>
  )
}

type Props = {
  row: SimRow
  index: number
  data: RowData
  stops: [number, number][]
  /** the search's look */
  className: string
}

/** A row of the table to read only: the editor's cells with nothing to type, pick, drag or remove. */
export const ViewRow = memo(function ViewRow({ row, index, data, stops, className }: Props) {
  const { member } = data
  const label = rowLabel(member.names, row.ability, data.unknown ?? undefined)
  return (
    <div
      className={rowClass(rowFull(member.names, row.ability), data, className)}
      style={{ '--char-color': member.color } as CSSProperties}
      data-row={index}
    >
      <div className="rot-td rot-col-num" onClick={() => showRowOnTimeline(index)}>
        {index + 1}
      </div>
      <div className="rot-td rot-col-char">
        <span className="rot-char-name">{member.label}</span>
      </div>
      <Skill row={row} data={data} label={label} />
      <ViewExit row={row} data={data} />
      <RowTiming casts={data.casts} stops={stops} start={data.at} />
      <HitsCell hits={data.hits} character={member} name={label} />
      <ResourceCells held={data.resources} offTune={data.offTune} />
      <ForteCell gauges={data.forte} character={member} />
      <RowNotes data={data} />
    </div>
  )
})
