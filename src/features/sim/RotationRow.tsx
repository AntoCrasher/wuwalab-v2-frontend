import type { CSSProperties, HTMLAttributes } from 'react'
import { clock, gameFrame, type SimCast, type SimHit, type SimRow } from '@/lib/simTypes'
import { Button, GridText } from '@/ui'
import { HitsCell } from './HitsCell'
import { endedText, frames, startOf } from './simFormat'
import { SkillCell } from './SkillCell'

type Props = {
  row: SimRow
  index: number
  casts: SimCast[]
  /** the run's time stop windows: the time column is game time, the frame under it real time */
  stops: [number, number][]
  hits: SimHit[]
  skillLevel: number
  character: { label: string; color: string }
  names: string[]
  onSet: (row: SimRow) => void
  onRemove: () => void
  drag: { className: string; handle: HTMLAttributes<HTMLDivElement>; target: HTMLAttributes<HTMLDivElement> }
}

function frameOf(text: string): number | null {
  const value = Number(text)
  return text.trim() === '' || !Number.isFinite(value) ? null : value
}

function rowClass(row: SimRow, drag: string): string {
  return ['rot-row', row.name.startsWith('Liberation') ? 'rot-row--lib' : '', drag].join(' ')
}

function Timing({ casts, stops }: { casts: SimCast[]; stops: [number, number][] }) {
  const first = casts[0]
  const last = casts.at(-1)
  return (
    <>
      <div className={first === undefined ? 'rot-td rot-col-time dim' : 'rot-td rot-col-time'}>
        <span className="time-secs">{first === undefined ? '—' : clock(gameFrame(first.start, stops))}</span>
        {first !== undefined && <span className="time-frames">{frames(first.start)}f</span>}
      </div>
      <div className="rot-td rot-col-length">
        {first === undefined || last === undefined ? '—' : `${frames(last.end - first.start)}f`}
      </div>
      <div className="rot-td rot-col-ended">{endedText(casts)}</div>
    </>
  )
}

export function RotationRow(props: Props) {
  const { row, index, casts, hits, skillLevel, character, names, onSet, onRemove, drag } = props
  const style = { '--char-color': character.color } as CSSProperties

  return (
    <div className={rowClass(row, drag.className)} style={style} {...drag.target}>
      <div className="rot-td rot-col-num" {...drag.handle}>
        {index + 1}
      </div>
      <div className="rot-td rot-col-char">
        <span className="rot-char-name">{character.label}</span>
      </div>
      <SkillCell value={row.name} names={names} onPick={(name) => onSet({ ...row, name })} />
      <div className="rot-td rot-col-frame">
        <GridText
          label="Not before"
          value={row.notBefore === null ? '' : String(row.notBefore)}
          onChange={(text) => onSet({ ...row, notBefore: frameOf(text) })}
        />
      </div>
      <Timing casts={casts} stops={props.stops} />
      <HitsCell hits={hits} start={startOf(casts)} character={character} skillLevel={skillLevel} />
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
    </div>
  )
}
