import type { CSSProperties, HTMLAttributes } from 'react'
import type { SimCast, SimHit, SimRow } from '@/lib/simTypes'
import { Button, GridText } from '@/ui'
import { CharacterCell } from './CharacterCell'
import { HitsCell } from './HitsCell'
import { RowTiming } from './RowTiming'
import { startOf } from './simFormat'
import type { Member } from './simTeam'
import { SkillCell } from './SkillCell'
import { SwapCell, type Swap } from './SwapCell'

type Props = {
  row: SimRow
  index: number
  casts: SimCast[]
  /** the run's time stop windows: the time column is game time, the frame under it real time */
  stops: [number, number][]
  hits: SimHit[]
  /** what the game would not play this way (v1's error bar under the row) */
  errors: string[]
  /** the SwapF cell: whether a swap goes out of it, and the frame it went on */
  swap: Swap
  skillLevel: number
  /** the row's own character, and everyone it can be changed to */
  member: Member
  team: Member[]
  onSet: (row: SimRow) => void
  onRemove: () => void
  drag: { className: string; handle: HTMLAttributes<HTMLDivElement>; target: HTMLAttributes<HTMLDivElement> }
}

function frameOf(text: string): number | null {
  const value = Number(text)
  return text.trim() === '' || !Number.isFinite(value) ? null : value
}

/** The row for another character: its skill stays when that character has one of that name, else it waits for one. */
function recast(row: SimRow, character: number, team: Member[]): SimRow {
  const names = team.find((member) => member.id === character)?.names ?? []
  return { ...row, character, name: names.includes(row.name) ? row.name : '' }
}

function rowClass(row: SimRow, errors: string[], drag: string): string {
  const lib = row.name.startsWith('Liberation') ? 'rot-row--lib' : ''
  return ['rot-row', lib, errors.length > 0 ? 'rot-row--error' : '', drag].join(' ')
}

export function RotationRow(props: Props) {
  const { row, index, casts, hits, errors, skillLevel, member, team, onSet, onRemove, drag } = props
  const style = { '--char-color': member.color } as CSSProperties

  return (
    <div className={rowClass(row, errors, drag.className)} style={style} {...drag.target}>
      <div className="rot-td rot-col-num" {...drag.handle}>
        {index + 1}
      </div>
      <CharacterCell value={member} team={team} onPick={(id) => onSet(recast(row, id, team))} />
      <SkillCell
        value={row.name === '' ? null : row.name}
        names={member.names}
        onPick={(name) => onSet({ ...row, name })}
      />
      <SwapCell
        swap={props.swap}
        value={row.swapFrame}
        onChange={(swapFrame) => onSet({ ...row, swapFrame })}
      />
      <div className="rot-td rot-col-frame">
        <GridText
          label="Not before"
          value={row.notBefore === null ? '' : String(row.notBefore)}
          onChange={(text) => onSet({ ...row, notBefore: frameOf(text) })}
        />
      </div>
      <RowTiming casts={casts} stops={props.stops} />
      <HitsCell hits={hits} start={startOf(casts)} character={member} skillLevel={skillLevel} />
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
      {errors.map((error) => (
        <div key={error} className="rot-row-error-bar">
          {error}
        </div>
      ))}
    </div>
  )
}
