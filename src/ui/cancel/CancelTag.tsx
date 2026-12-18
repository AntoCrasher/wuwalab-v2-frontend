import { cancelLabel } from '@/lib/sim/cancelNames'
import './cancelTag.css'

/** A cancel type or variant as a menu or a list shows it: its tag in its color (none: a dashed blank one). `label`: its own name. */
export function CancelTag({ type, label }: { type: string | null; label?: string | null }) {
  return (
    <span className={`rot-cdrop-tag rot-cancel-${type ?? 'none'}`}>
      <span className="rot-cdrop-text">{label ?? (type === null ? 'NONE' : cancelLabel(type))}</span>
    </span>
  )
}
