import type { CSSProperties } from 'react'
import type { SimHit } from '@/lib/simTypes'
import { HitsCell } from './HitsCell'

type Props = {
  label: string
  hits: SimHit[]
  start: number | null
  character: { label: string; color: string }
  skillLevel: number
}

/** "↳ name" under the row that set a side skill off (v1's rot-subrow): only its hits, timed from the row's start. */
export function RotationSubRow({ label, hits, start, character, skillLevel }: Props) {
  const style = { '--char-color': character.color } as CSSProperties

  return (
    <div className="rot-row rot-subrow" style={style}>
      <div className="rot-td rot-col-num" />
      <div className="rot-td rot-col-char" />
      <div className="rot-td rot-col-skill rot-subrow-label">↳ {label}</div>
      <div className="rot-td rot-col-swap" />
      <div className="rot-td rot-col-cancel" />
      <div className="rot-td rot-col-time" />
      <div className="rot-td rot-col-length" />
      <div className="rot-td rot-col-ended" />
      <HitsCell hits={hits} start={start} character={character} skillLevel={skillLevel} />
      <div className="rot-td rot-col-remove" />
    </div>
  )
}
