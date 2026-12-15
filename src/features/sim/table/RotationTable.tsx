import { Fragment, memo, useMemo, useRef, useState } from 'react'
import { useUrlFlag } from '@/ui'
import type { Loop } from '@/lib/sim/simLoop'
import type { SimRow, SimTimeline } from '@/lib/sim/simTypes'
import { EmptyRow } from './EmptyRow'
import { MarkerRow } from './MarkerRow'
import { RotationRow } from './RotationRow'
import { RowEditPopup } from './RowEditPopup'
import { RotationSubRow } from './RotationSubRow'
import type { RowStatus } from './RowStatuses'
import { StatusRow } from './StatusRow'
import { useStatusLogs } from '../statusLogs'
import type { Member } from '../simTeam'
import { LOOP_MARKERS_FLAG, PLAIN_ROWS_FLAG } from '../viewFlags'
import { useRowActions, type RowActions } from './rowActions'
import { rowDataOf, sameRow, sameRowData, type RowData } from './rowData'
import { useRowKeys } from './rowKeys'
import { useTableEdit, type Change } from './useTableEdit'
import './simEdit.css'

/**
 * The status rows under an action: its ticks while the NS Breakdown tab's Tick logs is on, its detonations while
 * Detonation logs is.
 */
function StatusRows({ lines }: { lines: RowStatus[] }) {
  const logs = useStatusLogs()
  const shown = lines.filter(
    (line) =>
      (line.event.kind === 'tick' && logs.ticks) || (line.event.kind === 'detonate' && logs.detonations),
  )
  return shown.map((line, index) => <StatusRow key={`${line.event.frame} ${index}`} line={line} />)
}

type Props = {
  rows: SimRow[]
  loop: Loop
  /** the characters the rows can be for: the team's */
  team: Member[]
  timeline: SimTimeline | null
  onChange: Change
  onUndo: () => void
  onRedo: () => void
}

type GroupProps = {
  row: SimRow
  index: number
  id: number
  team: Member[]
  data: RowData
  /** the run's time stop windows */
  stops: [number, number][]
  className: string
  insert: 'above' | 'below' | null
  actions: RowActions
}

/** Each column's head and its look: v1's figure columns (Time, DMG) read brighter and larger; Length is one of them. */
const HEADS: [string, string][] = [
  ['#', 'rot-th rot-th--num'],
  ['Character', 'rot-th'],
  ['Skill', 'rot-th'],
  ['SwapF', 'rot-th rot-th--frame'],
  ['CancelF', 'rot-th rot-th--frame'],
  ['Cancel', 'rot-th'],
  ['Edit', 'rot-th rot-th--edit'],
  ['Time', 'rot-th rot-th--stat'],
  ['Length', 'rot-th rot-th--stat'],
  ['DMG', 'rot-th rot-th--dmg'],
  ['Concerto', 'rot-th rot-th--stat'],
  ['Energy', 'rot-th rot-th--stat'],
  ['Off-Tune', 'rot-th rot-th--stat'],
  ['Forte', 'rot-th'],
  ['', 'rot-th'],
]

const NO_STOPS: [number, number][] = []

function sameGroup(a: GroupProps, b: GroupProps): boolean {
  return (
    a.index === b.index &&
    a.id === b.id &&
    a.team === b.team &&
    a.stops === b.stops &&
    a.className === b.className &&
    a.insert === b.insert &&
    a.actions === b.actions &&
    sameRow(a.row, b.row) &&
    sameRowData(a.data, b.data)
  )
}

/** One rotation row, then a "↳" sub-row per side skill it set off; drawn again only when something of its own changed. */
const RowGroup = memo(function RowGroup({ data, ...row }: GroupProps) {
  return (
    <>
      <RotationRow data={data} {...row} />
      {data.subs.map((sub) => (
        <RotationSubRow key={sub.label} label={sub.label} hits={sub.hits} character={data.member} />
      ))}
      <StatusRows lines={data.statuses} />
    </>
  )
}, sameGroup)

function TableHead() {
  return (
    <div className="rot-header">
      {HEADS.map(([head, look], index) => (
        <span key={`${index} ${head}`} className={look}>
          {head}
        </span>
      ))}
    </div>
  )
}

/**
 * The row whose Edit popup is open, and its Edit button: what the popup stands beside. A click on the open row's own
 * button closes it: the popup's light dismiss does that, on this click or just before it, so the row is not opened again.
 */
function useRowPopup() {
  const [index, setIndex] = useState<number | null>(null)
  const anchor = useRef<HTMLElement | null>(null)
  const closed = useRef({ row: -1, at: 0 })
  const close = () => {
    closed.current = { row: index ?? -1, at: performance.now() }
    setIndex(null)
  }
  const open = (row: number) => {
    const own = index === row || (closed.current.row === row && performance.now() - closed.current.at < 400)
    // after the click: an open popup closes on this same click, which would close the new one too
    window.setTimeout(() => {
      if (!own) {
        anchor.current = document.querySelector<HTMLElement>(`[data-row="${row}"] .rot-col-edit`)
        setIndex(row)
      }
    }, 0)
  }
  return { index, anchor, open, close }
}

type MarkersProps = { at: number; loop: Loop; onPress: RowActions['press'] }

/** The loop markers that stand above the row (the rows' count: the trailing empty row). */
function Markers({ at, loop, onPress }: MarkersProps) {
  return (
    <>
      {loop.start === at && <MarkerRow marker="start" onPress={onPress} />}
      {loop.end === at && <MarkerRow marker="end" onPress={onPress} />}
    </>
  )
}

/** Each row with its key and its part of the run. */
function useKeyedRows({ rows, team, timeline }: Pick<Props, 'rows' | 'team' | 'timeline'>) {
  const ids = useRowKeys(rows)
  const data = useMemo(() => rowDataOf(rows, team, timeline), [rows, team, timeline])
  const keyed = rows.flatMap((row, index) => {
    const [id, own] = [ids[index], data[index]]
    return id === undefined || own === undefined ? [] : [{ row, index, id, data: own }]
  })
  return { ids, keyed }
}

export function RotationTable({ rows, loop, team, timeline, onChange, onUndo, onRedo }: Props) {
  const [markers] = useUrlFlag(LOOP_MARKERS_FLAG)
  const table = useTableEdit({ rows, loop }, onChange, { undo: onUndo, redo: onRedo })
  const { ids, keyed } = useKeyedRows({ rows, team, timeline })
  const popup = useRowPopup()
  const actions = useRowActions({ rows, ids, team, table, onOpen: popup.open })
  const [plainRows] = useUrlFlag(PLAIN_ROWS_FLAG)

  return (
    <div
      className={plainRows ? 'rot-table-wrap is-plain-rows' : 'rot-table-wrap'}
      onMouseMove={table.insert.onMouseMove}
      onMouseLeave={table.insert.onMouseLeave}
      onFocus={table.onFocus}
    >
      <TableHead />
      {keyed.map((one) => {
        const { id, index } = one
        const edit = table.edit(index)
        return (
          <Fragment key={id}>
            {markers && <Markers at={index} loop={loop} onPress={actions.press} />}
            <RowGroup
              {...one}
              team={team}
              stops={timeline?.stops ?? NO_STOPS}
              className={index === popup.index ? `${edit.className} is-editing` : edit.className}
              insert={edit.insert}
              actions={actions}
            />
          </Fragment>
        )
      })}
      {markers && <Markers at={rows.length} loop={loop} onPress={actions.press} />}
      <RowEditPopup popup={popup} panel={{ rows, team, timeline, onChange: table.apply }} />
      {team.length > 0 && (
        <EmptyRow
          key={rows.length}
          rows={rows}
          team={team}
          onChange={table.apply}
          onEnter={table.emptyEnter}
          edit={table.edit(rows.length)}
          onPress={actions.press}
        />
      )}
    </div>
  )
}
