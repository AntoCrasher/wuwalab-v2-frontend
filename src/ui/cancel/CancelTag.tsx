import { cancelLabel } from '@/lib/sim/cancelNames'
import './cancelTag.css'

/** A cancel type or variant as a menu or a list shows it: its tag in its color (none: a dashed blank one). */
export function CancelTag({ type }: { type: string | null }) {
  return (
    <span className={`rot-cdrop-tag rot-cancel-${type ?? 'none'}`}>
      {type === null ? 'NONE' : cancelLabel(type)}
    </span>
  )
}
