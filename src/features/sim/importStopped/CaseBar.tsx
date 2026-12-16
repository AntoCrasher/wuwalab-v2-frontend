import type { BlockedCase } from '@/lib/sim/runImport'

/** Room after the later mark, so its label stays inside. */
const ROOM = 1.5
/** Marks closer than this part of the bar turn their labels away from each other. */
const CLOSE = 0.4

/** The cast's first frames as a bar: the part that played, where it was cut, and the earliest normal cancel. */
export function CaseBar({ cut }: { cut: BlockedCase }) {
  const normal = cut.earliestCancel
  const end = Math.max(cut.next, normal ?? 0, 1) * ROOM
  const at = (frame: number) => `${(frame / end) * 100}%`
  const late = normal !== null && cut.next > normal
  const close = Math.abs(cut.next - (normal ?? Infinity)) / end < CLOSE
  const side = (earlier: boolean) => (close && earlier ? ' stopped-bar-mark--left' : '')
  return (
    <div className="stopped-bar" aria-hidden="true">
      <span className="stopped-bar-played" style={{ width: at(cut.next) }} />
      <span className={`stopped-bar-mark stopped-bar-mark--cut${side(!late)}`} style={{ left: at(cut.next) }}>
        <i>canceled {cut.next.toFixed(2)}f</i>
      </span>
      {normal !== null && (
        <span className={`stopped-bar-mark${side(late)}`} style={{ left: at(normal) }}>
          <i>normal cancel {normal.toFixed(1)}f</i>
        </span>
      )}
    </div>
  )
}
