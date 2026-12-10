import { hasRow, rowFull, rowLabel, versionOf } from '@/lib/sim/rowNames'
import type { CSSProperties } from 'react'
import type { SimRow } from '@/lib/sim/simTypes'
import { Button } from '@/ui'
import { CancelTypeCell } from './CancelTypeCell'
import { CharacterCell } from './CharacterCell'
import { ForteCell } from './ForteCell'
import { HitsCell } from './HitsCell'
import { ResourceCells } from './ResourceCells'
import { RowTiming } from './RowTiming'
import type { Member } from '../simTeam'
import { SkillCell } from './SkillCell'
import { isHold } from '../simFormat'
import { cancelMissed, menuFrames, SWAP_IN, withCancelType, withVariant } from './rowEdits'
import { WaitCell } from './WaitCell'
import { FrameCell } from './FrameCell'
import { InsertLine } from './InsertLine'
import type { RowActions } from './rowActions'
import type { RowData } from './rowData'
import { RowStatuses } from './RowStatuses'

type Props = {
  row: SimRow
  index: number
  /** the row's part of the run: its casts, hits, notes, cuts, resources and forte, and its own character */
  data: RowData
  /** the run's time stop windows: the time column is game time, the frame under it real time */
  stops: [number, number][]
  /** everyone the row can be changed to */
  team: Member[]
  /** the table's classes for it: dragged, dragged over, selected */
  className: string
  /** the insert line lit on its top or bottom edge */
  insert: 'above' | 'below' | null
  actions: RowActions
}

/** The row for another character: its skill stays when that character has the same one, else it waits for one. */
function recast(row: SimRow, character: number, team: Member[]): SimRow {
  const names = team.find((member) => member.id === character)?.names ?? []
  return { ...row, character, ability: hasRow(names, row.ability) ? row.ability : null }
}

function rowClass(full: string, { errors, warnings, dark }: RowData, drag: string): string {
  const lib = full.startsWith('Liberation') ? 'rot-row--lib' : ''
  // the row's tint: an error first, then a wait on the character's state, a delay (a cooldown, a window), late
  const kind = ['state', 'delay', 'late'].find((name) => warnings.some((warning) => warning.kind === name))
  const tint = errors.length > 0 ? 'rot-row--error' : kind === undefined ? '' : `rot-row--${kind}`
  return ['rot-row', lib, tint, dark ? 'rot-row--dark' : '', drag].join(' ')
}

/**
 * How the row hands over: its typed swap frame, its typed cancel frame and its cancel type; the rest of its settings
 * are in its Edit panel. On a Hold row (the variant) with no cancel type the cancel frame is how long its key stays
 * down; with no cancel type a typed frame is a wait (`WaitCell`), set in the panel.
 */
function ExitCells(props: Props) {
  const { row, index, actions } = props
  const { swap, swapFrame, cancel, echoCut, cancelOptions } = props.data
  const hold = isHold(row)
  const setCancel = (cancelFrame: number | null) =>
    actions.set(index, { ...row, cancelFrame }, `cancel ${index}`)
  return (
    <>
      <FrameCell kind="swap" cut={swap} value={swapFrame} onChange={(frame) => actions.swap(index, frame)} />
      {/* a cancel frame only for a picked cancel type; a summon echo's row always has its press frame there */}
      {echoCut !== null ? (
        <FrameCell kind="echo" cut={echoCut} value={row.cancelFrame} onChange={setCancel} />
      ) : row.cancelType === null && !hold ? (
        <WaitCell frame={row.cancelFrame} swapIn={row.ability === SWAP_IN} />
      ) : (
        <FrameCell
          kind={hold ? 'hold' : 'cancel'}
          cut={cancel}
          value={row.cancelFrame}
          onChange={setCancel}
        />
      )}
      <CancelTypeCell
        value={row.cancelType}
        auto={props.data.casts.some((cast) => cast.ended === 'walk') ? 'walk' : null}
        options={cancelOptions}
        frames={menuFrames(row, props.data.cancelFrames, cancel)}
        missed={cancelMissed(row, cancel)}
        onPick={(cancelType) => actions.set(index, withCancelType(row, cancelType))}
      />
      <div className="rot-td rot-col-edit">
        <Button
          variant="ghost"
          size="sm"
          label="Edit row"
          tooltip="Edit row"
          isIconOnly
          icon="✎"
          onClick={() => actions.open(index)}
        />
      </div>
    </>
  )
}

/** The row's number: the handle it is dragged by; a click with Shift selects. */
function NumberCell({ index, actions }: Pick<Props, 'index' | 'actions'>) {
  return (
    <div
      className="rot-td rot-col-num"
      draggable
      onDragStart={(event) => actions.dragStart(index, event)}
      onDragEnd={(event) => actions.dragEnd(index, event)}
      onClick={(event) => actions.number(index, event.shiftKey)}
    >
      {index + 1}
    </div>
  )
}

/** The row with another ability: its variant goes, and a summon echo's row has no swap frame. */
function withAbility(row: SimRow, ability: SimRow['ability'], member: Member): SimRow {
  return {
    ...withVariant(row, null),
    ability,
    swapFrame: ability === member.summonRow ? null : row.swapFrame,
  }
}

export function RotationRow(props: Props) {
  const { row, index, team, actions } = props
  const { casts, hits, member } = props.data
  const label = rowLabel(member.names, row.ability, props.data.unknown ?? undefined)

  return (
    <div
      className={rowClass(rowFull(member.names, row.ability), props.data, props.className)}
      style={{ '--char-color': member.color } as CSSProperties}
      data-row={index}
      onDragOver={(event) => actions.dragOver(index, event)}
      onDrop={(event) => actions.drop(index, event)}
    >
      <NumberCell index={index} actions={actions} />
      <CharacterCell value={member} team={team} onPick={(id) => actions.set(index, recast(row, id, team))} />
      <SkillCell
        index={index}
        character={member.id}
        value={row.ability === null ? null : { id: row.ability, label }}
        names={member.names}
        version={versionOf(member.names, casts.find((cast) => typeof cast.ability === 'number')?.ability)}
        variant={row.variant ?? null}
        onPick={(ability, cut) => actions.pick(index, withAbility(row, ability, member), cut)}
        onEnter={(shift) => actions.enter(index, shift)}
      />
      <ExitCells {...props} />
      <RowTiming casts={casts} stops={props.stops} start={props.data.at} />
      <HitsCell hits={hits} character={member} name={label} />
      <ResourceCells held={props.data.resources} offTune={props.data.offTune} />
      <ForteCell gauges={props.data.forte} character={member} />
      <div className="rot-td rot-col-remove">
        <Button
          variant="ghost"
          size="sm"
          label="Remove"
          tooltip="Remove"
          isIconOnly
          icon="✕"
          onClick={() => actions.remove(index)}
        />
      </div>
      {props.insert !== null && <InsertLine side={props.insert} onInsert={() => actions.insert(index)} />}
      <RowNotes data={props.data} />
    </div>
  )
}

/** Under the row: its errors (red), its other notes in their kind's color (`rowNotes.css`), then the enemy's status lines. */
function RowNotes({ data }: { data: RowData }) {
  const { errors, warnings, statuses } = data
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
      <RowStatuses lines={statuses} />
    </>
  )
}
