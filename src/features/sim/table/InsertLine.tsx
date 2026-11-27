import { Tooltip } from '@/ui'

type Props = { side: 'above' | 'below'; onInsert: () => void }

/**
 * v1's insert line (rows.css .rot-insert, interactions/insertLine.js): with Shift held near a row's top or bottom edge
 * over its character cell, that line lights in the accent; a click inserts an empty row there.
 */
export function InsertLine({ side, onInsert }: Props) {
  return (
    <Tooltip content="Insert a row here (Shift+Enter inserts one below)" hasHoverIndication={false}>
      <button
        type="button"
        className={`rot-insert rot-insert--${side}`}
        aria-label="Insert a row here"
        onMouseDown={(event) => event.preventDefault()}
        onClick={onInsert}
      />
    </Tooltip>
  )
}
