import type { CSSProperties } from 'react'
import type { SimHit } from '@/lib/sim/simTypes'
import { useBuffNames } from '@/ui'
import { subLabel } from '../simFormat'
import { HitsCell } from './HitsCell'

type Props = {
  label: string
  hits: SimHit[]
  character: { label: string; color: string }
}

/** "↳ name" under the row that set a side skill off (v1's rot-subrow): only its hits. */
export function RotationSubRow({ label: sub, hits, character }: Props) {
  const label = subLabel(sub, useBuffNames())
  const style = { '--char-color': character.color } as CSSProperties

  return (
    <div className="rot-row rot-subrow" style={style}>
      <div className="rot-td rot-col-num" />
      <div className="rot-td rot-col-char" />
      <div className="rot-td rot-col-skill rot-subrow-label">↳ {label}</div>
      <div className="rot-td rot-col-swap" />
      <div className="rot-td rot-col-cancel" />
      <div className="rot-td rot-col-canceltype" />
      <div className="rot-td rot-col-variant" />
      <div className="rot-td rot-col-time" />
      <div className="rot-td rot-col-length" />
      <HitsCell hits={hits} character={character} name={label} />
      <div className="rot-td rot-col-concerto" />
      <div className="rot-td rot-col-energy" />
      <div className="rot-td rot-col-offtune" />
      <div className="rot-td rot-col-forte" />
      <div className="rot-td rot-col-remove" />
    </div>
  )
}
