import type { ReactNode } from 'react'
import type { CalculatedCopy, CalculationBatch, CalculationItem } from '@/lib/calculations'

const LAST = 6

type Timed = CalculationItem & { seconds: number; finishedAt: string }

const timedOf = (batch: CalculationBatch) =>
  batch.items.filter((item): item is Timed => item.seconds !== null && item.finishedAt !== null)

const newestFirst = (items: Timed[]) =>
  [...items].reverse().sort((a, b) => b.finishedAt.localeCompare(a.finishedAt))

const secondsText = (seconds: number) => `${seconds.toFixed(seconds < 10 ? 2 : 1)} s`

/** "0.84 s each" and, as several run at once, how many get done in a second. */
function speedText(batch: CalculationBatch, timed: Timed[]): string {
  const mean = timed.reduce((sum, item) => sum + item.seconds, 0) / timed.length
  const last = Math.max(...timed.map((item) => Date.parse(item.finishedAt)))
  const elapsed = batch.startedAt === null ? 0 : (last - Date.parse(batch.startedAt)) / 1000
  const rate = elapsed < 1 ? '' : ` · ${(timed.length / elapsed).toFixed(1)} per second`
  return `${secondsText(mean)} each${rate}`
}

/** The damage's change of the copy that changed most, "changed" when its damage did not. */
function changeText(copies: CalculatedCopy[]): string {
  const changes = copies.map(({ before, after }) =>
    before === null || after === null || before.totalDamage === 0
      ? 0
      : ((after.totalDamage - before.totalDamage) / before.totalDamage) * 100,
  )
  const most = changes.reduce((top, one) => (Math.abs(one) > Math.abs(top) ? one : top), 0)
  return Math.abs(most) < 0.005 ? 'changed' : `changed ${most > 0 ? '+' : '−'}${Math.abs(most).toFixed(2)}%`
}

function outcomeOf(item: CalculationItem): { text: string; tone: string } {
  if (item.state !== 'done') {
    return { text: item.state, tone: item.state === 'warned' ? 'is-warn' : 'is-error' }
  }
  const changed = Object.values(item.copies).filter((copy) => copy.state === 'changed')
  return changed.length === 0 ? { text: 'same', tone: '' } : { text: changeText(changed), tone: 'is-up' }
}

type Props = { batch: CalculationBatch; nameOf: (id: number) => ReactNode }

/** The last rotations that finished, what came out and how long each took, under the batch's average. */
export function CalculationSpeed({ batch, nameOf }: Props) {
  const timed = timedOf(batch)
  if (timed.length === 0) {
    return null
  }
  return (
    <div className="calc-speed">
      <span className="calc-speed-head">
        Last {Math.min(LAST, timed.length)}
        <b>Average {speedText(batch, timed)}</b>
      </span>
      {newestFirst(timed)
        .slice(0, LAST)
        .map((item) => {
          const { text, tone } = outcomeOf(item)
          return (
            <span key={item.rotationId} className="calc-speed-line">
              <span>{nameOf(item.rotationId)}</span>
              <span className={`calc-speed-outcome ${tone}`}>{text}</span>
              <span className="calc-speed-time">{secondsText(item.seconds)}</span>
            </span>
          )
        })}
    </div>
  )
}
