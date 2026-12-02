import { useState } from 'react'
import { Tooltip } from '@/ui'
import './cancelDrop.css'

type Props = {
  value: string | null
  options: string[]
  onPick: (type: string | null) => void
  /** a cancel the engine made by itself (`walk`: a short walk ends the cast's leftover animation); shown, never picked */
  auto?: string | null
  /** the cell's column: the cancel type's, or the Variant column (the same chip and menu) */
  column?: string
}

const LABELS: Record<string, string> = {
  cancel: 'CANCEL',
  icancel: 'ICANCEL',
  dash: 'DASH',
  idash: 'IDASH',
  jump: 'JUMP',
  ijump: 'IJUMP',
  buffer: 'BUFFER',
  hold: 'HOLD',
  spread: 'SPREAD',
  snip: 'SNIP',
  walk: 'WALK',
}

const AUTO_TIPS: Record<string, string> = {
  walk: 'Automatic: a short walk ends what is left of this animation, so the next row can start',
}

/** The engine's own cancel on a row with none picked: its chip in outline, with what it is. */
function AutoCancel({ type }: { type: string }) {
  return (
    <div className="rot-td rot-cdrop-col rot-col-canceltype">
      <Tooltip content={AUTO_TIPS[type] ?? 'Automatic'} hasHoverIndication={false}>
        <div className={`rot-cdrop rot-cancel-${type} is-auto`}>
          <span className="rot-cdrop-trigger">{label(type)}</span>
        </div>
      </Tooltip>
    </div>
  )
}

const label = (type: string | null) => (type === null ? '—' : (LABELS[type] ?? type.toUpperCase()))

/**
 * The row's cancel type, v1's cancel dropdown (`.rot-cdrop`): the picked type a solid chip in its color, none a dim —;
 * the menu lists — and the types the row can pick here (its flags on /admin/cancels, and the priority opening before
 * its total frames). A row with none to pick shows nothing, as v1. A picked type no longer possible stays listed so
 * it can be taken off; the run ignores it and says so under the row.
 */
export function CancelTypeCell({
  value,
  options,
  onPick,
  auto = null,
  column = 'rot-col-canceltype',
}: Props) {
  const [open, setOpen] = useState(false)
  const items = [null, ...options, ...(value !== null && !options.includes(value) ? [value] : [])]
  if (value === null && auto !== null) {
    return <AutoCancel type={auto} />
  }
  if (items.length === 1) {
    return <div className={`rot-td rot-cdrop-col ${column}`} />
  }
  function pick(type: string | null) {
    setOpen(false)
    onPick(type)
  }
  return (
    <div className={`rot-td rot-cdrop-col ${column}`}>
      <div
        className={`rot-cdrop rot-cancel-${value ?? 'none'}${open ? ' rot-cdrop--open' : ''}`}
        role="button"
        tabIndex={0}
        onClick={() => setOpen((was) => !was)}
        onBlur={() => setOpen(false)}
      >
        <span className="rot-cdrop-trigger">{label(value)}</span>
        {open && (
          <div className="rot-cdrop-menu">
            {items.map((type) => (
              <div
                key={type ?? 'none'}
                className={`rot-cdrop-item rot-cancel-${type ?? 'none'}${type === value ? ' rot-cdrop-active' : ''}`}
                // before the blur closes the menu
                onMouseDown={(event) => {
                  event.preventDefault()
                  pick(type)
                }}
              >
                {label(type)}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
