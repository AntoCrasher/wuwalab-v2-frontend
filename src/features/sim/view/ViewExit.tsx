import { cancelLabel } from '@/lib/sim/cancelNames'
import type { SimRow } from '@/lib/sim/simTypes'
import { isHold } from '../simFormat'
import { shownCancel, shownWait } from '../table/jumpShown'
import type { RowData } from '../table/rowData'
import { cancelNote } from '../table/rowEdits'
import { autoCancelOf, semiCutOf } from '../table/semiCut'

const round = (frame: number) => Math.round(frame * 100) / 100

function Frame({ column, frame }: { column: string; frame: number | null }) {
  return (
    <div className={`rot-td rot-col-frame rot-view-frame ${column}`}>{frame !== null && round(frame)}</div>
  )
}

/** The frame a row's cancel, summon echo or hold ended on; with none of them, the wait set on it. */
function cancelFrameOf(row: SimRow, data: RowData): number | null {
  const { echoCut, cancel } = data
  const semi = row.cancelType === null ? semiCutOf(row, data) : null
  if (semi !== null) {
    return semi.shown ? semi.actual : null
  }
  if (echoCut === null && row.cancelType === null && !isHold(row)) {
    return shownWait(row, data)
  }
  const cut = echoCut ?? cancel
  return cut.shown ? (cut.actual ?? row.cancelFrame) : null
}

/** How the row hands over: the frames it happened on and the cancel type, as v1 shows them. */
export function ViewExit({ row, data }: { row: SimRow; data: RowData }) {
  const { swap, swapFrame } = data
  const type = shownCancel(row, data) ?? autoCancelOf(row, data)
  const missed = cancelNote(row, data.cancel) === null ? '' : ' is-missed'
  return (
    <>
      <Frame column="rot-col-swap" frame={swap.shown ? (swap.actual ?? swapFrame) : null} />
      <Frame column="rot-col-cancel" frame={cancelFrameOf(row, data)} />
      <div className="rot-td rot-cdrop-col rot-col-canceltype">
        {type !== null && (
          <div className={`rot-cdrop rot-cancel-${type}${missed}`}>
            <span className="rot-cdrop-trigger">{cancelLabel(type)}</span>
          </div>
        )}
      </div>
    </>
  )
}
