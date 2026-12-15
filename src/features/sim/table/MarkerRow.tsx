import type { MouseEvent } from 'react'
import type { Marker } from './loopItems'
import './markerRow.css'

const LABELS: Record<Marker, string> = { start: '▶ Loop Start', end: '■ Loop End' }

/** `onPress`: its handle pressed; none: a marker that only shows, with no handle */
type Props = { marker: Marker; onPress?: (event: MouseEvent<HTMLElement>) => void }

/** v1's loop marker: a line among the rows, dragged by its handle. */
export function MarkerRow({ marker, onPress }: Props) {
  return (
    <div className={`rot-row rot-row--marker rot-row--loop-${marker}`} data-marker={marker}>
      <div className="rot-td rot-col-num" onMouseDown={onPress}>
        {onPress === undefined ? '' : '⠿'}
      </div>
      <div className="rot-td rot-marker-label">{LABELS[marker]}</div>
    </div>
  )
}
