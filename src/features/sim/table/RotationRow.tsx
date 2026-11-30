import type { CSSProperties, HTMLAttributes } from 'react'
import type { SimRow, SimWarning } from '@/lib/sim/simTypes'
import { Button } from '@/ui'
import { CancelTypeCell } from './CancelTypeCell'
import { CharacterCell } from './CharacterCell'
import { ForteCell } from './ForteCell'
import { HitsCell } from './HitsCell'
import { ResourceCells } from './ResourceCells'
import { RowTiming } from './RowTiming'
import type { Member } from '../simTeam'
import { SkillCell } from './SkillCell'
import { FrameCell } from './FrameCell'
import { InsertLine } from './InsertLine'
import type { RowData } from './rowData'

type Props = {
  row: SimRow
  index: number
  /** the row's part of the run: its casts, hits, notes, cuts, resources and forte, and its own character */
  data: RowData
  /** the run's time stop windows: the time column is game time, the frame under it real time */
  stops: [number, number][]
  onSwap: (frame: number | null) => void
  /** everyone the row can be changed to */
  team: Member[]
  /** `key`: edits with the same key close together are one undo step (a typed frame) */
  onSet: (row: SimRow, key?: string) => void
  onRemove: () => void
  edit: RowEdit
}

/** What the table's editing gives the row: drag, selection, Enter, the insert line (`RotationTable`). */
export type RowEdit = {
  className: string
  handle: HTMLAttributes<HTMLDivElement>
  target: HTMLAttributes<HTMLDivElement>
  /** its number clicked; Shift selects */
  onNumber: (shift: boolean) => void
  /** Enter in its skill box */
  onEnter: (shift: boolean) => void
  /** the insert line lit on its top or bottom edge, and its click */
  insert: 'above' | 'below' | null
  onInsert: () => void
}

/** The row for another character: its skill stays when that character has one of that name, else it waits for one. */
function recast(row: SimRow, character: number, team: Member[]): SimRow {
  const names = team.find((member) => member.id === character)?.names ?? []
  return { ...row, character, name: names.includes(row.name) ? row.name : '' }
}

function rowClass(row: SimRow, errors: string[], warnings: SimWarning[], drag: string): string {
  const lib = row.name.startsWith('Liberation') ? 'rot-row--lib' : ''
  // the row's tint: an error first, then a wait on the character's state, a delay (a cooldown, a window), late
  const kind = ['state', 'delay', 'late'].find((name) => warnings.some((warning) => warning.kind === name))
  const tint = errors.length > 0 ? 'rot-row--error' : kind === undefined ? '' : `rot-row--${kind}`
  return ['rot-row', lib, tint, drag].join(' ')
}

/** How the row hands over: its typed swap frame, its typed cancel frame, and its cancel type. */
function ExitCells(props: Props) {
  const { row, index, onSwap, onSet } = props
  const { swap, swapFrame, cancel, echoCut, cancelOptions } = props.data
  return (
    <>
      <FrameCell kind="swap" cut={swap} value={swapFrame} onChange={onSwap} />
      {/* a cancel frame only for a picked cancel type; a summon echo's row always has its press frame there */}
      {echoCut !== null ? (
        <FrameCell
          kind="echo"
          cut={echoCut}
          value={row.cancelFrame}
          onChange={(cancelFrame) => onSet({ ...row, cancelFrame }, `cancel ${index}`)}
        />
      ) : row.cancelType === null ? (
        <div className="rot-td rot-col-cancel" />
      ) : (
        <FrameCell
          kind="cancel"
          cut={cancel}
          value={row.cancelFrame}
          onChange={(cancelFrame) => onSet({ ...row, cancelFrame }, `cancel ${index}`)}
        />
      )}
      <CancelTypeCell
        value={row.cancelType}
        options={cancelOptions}
        onPick={(cancelType) =>
          onSet({ ...row, cancelType, cancelFrame: cancelType === null ? null : row.cancelFrame })
        }
      />
    </>
  )
}

export function RotationRow(props: Props) {
  const { row, index, team, onSet, onRemove, edit } = props
  const { casts, hits, errors, warnings, member } = props.data
  const style = { '--char-color': member.color } as CSSProperties

  return (
    <div
      className={rowClass(row, errors, warnings, edit.className)}
      style={style}
      data-row={index}
      {...edit.target}
    >
      <div className="rot-td rot-col-num" {...edit.handle} onClick={(event) => edit.onNumber(event.shiftKey)}>
        {index + 1}
      </div>
      <CharacterCell value={member} team={team} onPick={(id) => onSet(recast(row, id, team))} />
      <SkillCell
        index={index}
        character={member.id}
        value={row.name === '' ? null : row.name}
        names={member.names}
        onPick={(name) =>
          onSet({ ...row, name, swapFrame: name === member.summonRow ? null : row.swapFrame })
        }
        onEnter={edit.onEnter}
      />
      <ExitCells {...props} />
      <RowTiming casts={casts} stops={props.stops} />
      <ResourceCells held={props.data.resources} />
      <HitsCell hits={hits} character={member} name={row.name} />
      <ForteCell gauges={props.data.forte} character={member} />
      <div className="rot-td rot-col-remove">
        <Button
          variant="ghost"
          size="sm"
          label="Remove"
          tooltip="Remove"
          isIconOnly
          icon="✕"
          onClick={onRemove}
        />
      </div>
      {edit.insert !== null && <InsertLine side={edit.insert} onInsert={edit.onInsert} />}
      <RowNotes errors={errors} warnings={warnings} />
    </div>
  )
}

/** The bars under the row: its errors (red), then its other notes in their kind's color (`rowNotes.css`). */
function RowNotes({ errors, warnings }: { errors: string[]; warnings: SimWarning[] }) {
  return (
    <>
      {errors.map((error) => (
        <div key={error} className="rot-row-error-bar">
          {error}
        </div>
      ))}
      {warnings.map((warning) => (
        <div key={warning.message} className={`rot-row-warning-bar rot-row-warning-bar--${warning.kind}`}>
          {warning.message}
        </div>
      ))}
    </>
  )
}
