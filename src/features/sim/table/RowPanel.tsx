import { needsVariant, rowLabel, variantOf } from '@/lib/sim/rowNames'
import type { SimRow, SimTimeline } from '@/lib/sim/simTypes'
import { frames as frameText, isHold } from '../simFormat'
import type { Member } from '../simTeam'
import { TypeMenu } from './CancelTypeCell'
import { rowDataAt, type RowData } from './rowData'
import { playedVariant } from './countShown'
import {
  cancelMissed,
  menuFrames,
  movesAfter,
  SWAP_IN,
  waitOf,
  withCancelType,
  withVariant,
} from './rowEdits'
import { semiCutOf } from './semiCut'
import { withSwapFrame } from './swapHost'
import type { Change } from './useTableEdit'
import { RowNumber } from './RowNumber'
import { SettingRow } from '../side/SettingRow'

export type RowPanelProps = {
  rows: SimRow[]
  team: Member[]
  timeline: SimTimeline | null
  onChange: Change
}

type Props = RowPanelProps & { index: number }

type FieldProps = { row: SimRow; data: RowData; set: (row: SimRow) => void }

/** What the frame field of the row is, by what the row is: a Hold, a summon echo, or any other. */
function frameField(row: SimRow, data: RowData) {
  const open = data.cancelFrames['none']
  if (data.echoCut !== null) {
    return {
      name: 'Echo frame',
      hint: 'How many frames after the ability before it (or after swapping in) this echo is cast.',
      byDefault: data.echoCut.actual ?? 1,
      min: 1,
    }
  }
  if (isHold(row)) {
    return {
      name: 'Hold frames',
      hint: 'How many frames into this row the key stays down. Empty: the whole hold.',
      byDefault: data.cancel.actual,
      min: 1,
    }
  }
  const typed = row.cancelType === null ? open : data.cancelFrames[row.cancelType]
  const floor =
    row.cancelType === null && open !== undefined
      ? ` Without a cancel, the earliest is ${frameText(open)}.`
      : ''
  return {
    name: 'Next cast frame',
    hint: `How many frames into this row the ${movesAfter(row.cancelType) && data.move !== null ? data.move.name.toLowerCase() : 'next row'} starts.${floor}`,
    // the frame the run took over on, as the table's cell shows it; before a run, the type's default
    byDefault: data.cancel.actual ?? data.cancel.next ?? typed ?? null,
    min: row.cancelType === null && open !== undefined ? open : 0,
  }
}

function FrameField({ row, data, set }: FieldProps) {
  // a Swap In only swaps out again: its one number is the Swap frame
  if (row.ability === SWAP_IN || (!data.cancel.shown && data.echoCut === null)) {
    return null
  }
  const field = frameField(row, data)
  const typedCut = data.echoCut !== null || semiCutOf(row, data) !== null || isHold(row)
  const waits = row.cancelType === null && !typedCut
  return (
    <SettingRow name={field.name} hint={field.hint}>
      <RowNumber
        label={field.name}
        value={waits ? waitOf(row, data.cancelFrames) : row.cancelFrame}
        byDefault={field.byDefault}
        min={field.min}
        onChange={(cancelFrame) => set({ ...row, cancelFrame })}
      />
    </SettingRow>
  )
}

/** On a row pressed by the player after its swap, or the rotation's first row: how long after the swap or the start. */
function AfterSwapField({ row, data, set, first }: FieldProps & { first: boolean }) {
  if (data.afterSwap === null) {
    return null
  }
  const name = first ? 'Frames after start' : 'Frames after swap'
  const from = first ? 'the rotation starts' : 'swapping in'
  const hint = `How many frames after ${from} this row starts. Empty: ${frameText(data.afterSwap.default)}.`
  return (
    <SettingRow name={name} hint={hint}>
      <RowNumber
        label={name}
        value={row.afterSwap ?? null}
        byDefault={data.afterSwap.frames}
        min={0}
        onChange={(afterSwap) => set({ ...row, afterSwap })}
      />
    </SettingRow>
  )
}

/** On a Hold row with a hold length that a pressed row follows: how long after the key comes up that row starts. */
function AfterReleaseField({ row, data, set }: FieldProps) {
  // a tapped row's release is its press: the number would be its Next cast frame again
  if (data.afterRelease === null || !isHold(row)) {
    return null
  }
  const name = 'Frames after release'
  const hint = `How many frames after the key comes up the next row is pressed; it still waits for the first frame this row allows. Empty: ${frameText(data.afterRelease.default)}.`
  return (
    <SettingRow name={name} hint={hint}>
      <RowNumber
        label={name}
        value={row.afterRelease ?? null}
        byDefault={data.afterRelease.frames}
        min={0}
        onChange={(afterRelease) => set({ ...row, afterRelease })}
      />
    </SettingRow>
  )
}

function CancelField({ row, data, set }: FieldProps) {
  if (data.cancelOptions.length === 0 && row.cancelType === null) {
    return null
  }
  const missed = cancelMissed(row, data.cancel)
  const hint = missed
    ? 'This cancel did not happen: the next row started at or after the chain window.'
    : 'How the next row cuts into this one. Each line shows the frame it cuts on by default.'
  return (
    <SettingRow name="Cancel" hint={hint}>
      <TypeMenu
        value={row.cancelType}
        options={data.cancelOptions}
        frames={menuFrames(row, data.cancelFrames, data.cancel)}
        missed={missed}
        onPick={(type) => set(withCancelType(row, type))}
      />
    </SettingRow>
  )
}

function VariantField({ row, data, set }: FieldProps) {
  const { names } = data.member
  const variant = variantOf(names, row)
  if (data.variantOptions.length === 0 && variant === null) {
    return null
  }
  // a default above what the cast began with plays the highest it can: that one is shown
  const shown =
    variant === null || data.variantOptions.includes(variant)
      ? variant
      : (playedVariant(data.casts) ?? variant)
  return (
    <SettingRow name="Variant" hint="Which version of the ability the row plays.">
      <TypeMenu
        value={shown}
        options={data.variantOptions}
        noneLine={needsVariant(names, row.ability) ? null : 'Plain'}
        onPick={(picked) => set(withVariant(row, picked))}
      />
    </SettingRow>
  )
}

/** The Dash or Jump the row's cancel type inserts: its own Next cast frame, and a Dash's Cancel. */
function MoveFields({ row, data, set }: FieldProps) {
  const move = data.move
  if (move === null || !movesAfter(row.cancelType)) {
    return null
  }
  const what = move.name.toLowerCase()
  const picked = row.moveType ?? null
  return (
    <section className="side-settings-group rot-edit-move">
      <h3 className="side-settings-head">Then · {move.name}</h3>
      <SettingRow name="Next cast frame" hint={`How many frames into the ${what} the next row starts.`}>
        <RowNumber
          label={`${move.name} next cast frame`}
          value={row.moveFrame ?? null}
          byDefault={move.actual ?? move.cancelFrames[picked ?? 'none'] ?? null}
          min={0}
          onChange={(moveFrame) => set({ ...row, moveFrame })}
        />
      </SettingRow>
      {(move.cancels.length > 0 || picked !== null) && (
        <SettingRow name="Cancel" hint={`How the next row cuts into the ${what}.`}>
          <TypeMenu
            value={picked}
            options={move.cancels}
            frames={move.cancelFrames}
            onPick={(moveType) => set({ ...row, moveType })}
          />
        </SettingRow>
      )}
    </section>
  )
}

/** On a Dodge row: the frame of its dash the enemy's attack lands on, where the perfect dodge takes over. */
function DodgeAtField({ row, data, set }: FieldProps) {
  if (data.dodge === null) {
    return null
  }
  const name = 'Dodge at'
  const { first, last } = data.dodge
  const hint = `How many frames into the dash the enemy's attack lands and the perfect dodge takes over. This dash allows ${frameText(first)} to ${frameText(last)}. Empty: ${frameText(data.dodge.default)}.`
  return (
    <SettingRow name={name} hint={hint}>
      <RowNumber
        label={name}
        value={row.dodgeAt ?? null}
        byDefault={data.dodge.frames ?? data.dodge.default}
        min={first}
        onChange={(dodgeAt) => set({ ...row, dodgeAt })}
      />
    </SettingRow>
  )
}

/** The row's settings, in the popup its Edit button opens. Each number says what it counts from. */
export function RowPanel({ rows, team, timeline, onChange, index }: Props) {
  const row = rows[index]
  if (row === undefined) {
    return null
  }
  const data = rowDataAt(rows, index, team, timeline)
  const set = (next: SimRow) =>
    onChange(
      rows.map((one, at) => (at === index ? next : one)),
      `row ${index}`,
    )
  const fields = { row, data, set }
  return (
    <div className="side-settings rot-edit-pop">
      <section className="side-settings-group">
        <h3 className="side-settings-head">
          Row {index + 1} · {data.member.label} · {rowLabel(data.member.names, row.ability)}
        </h3>
        <AfterSwapField {...fields} first={index === 0} />
        <AfterReleaseField {...fields} />
        <DodgeAtField {...fields} />
        <FrameField {...fields} />
        {data.swap.shown && (
          <SettingRow name="Swap frame" hint="How many frames into this row the swap out happens. Empty: 15.">
            <RowNumber
              label="Swap frame"
              value={data.swapFrame}
              byDefault={data.swap.actual ?? 15}
              min={0}
              onChange={(frame) => onChange(withSwapFrame(rows, index, team, frame), `swap ${index}`)}
            />
          </SettingRow>
        )}
        <CancelField {...fields} />
        <VariantField {...fields} />
      </section>
      <MoveFields {...fields} />
    </div>
  )
}
