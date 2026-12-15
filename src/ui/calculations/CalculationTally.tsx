import type { CalculationItem } from '@/lib/calculations'

type Part = { count: number; text: string; tone?: 'error' | 'warn' | 'up' }

function partsOf(items: CalculationItem[]): Part[] {
  const of = (state: CalculationItem['state']) => items.filter((item) => item.state === state).length
  const changed = items.filter((item) => Object.values(item.copies).some((copy) => copy.state === 'changed'))
  return [
    { count: changed.length, text: 'changed', tone: 'up' },
    { count: of('done'), text: 'done' },
    { count: of('warned'), text: 'to confirm', tone: 'warn' },
    { count: of('refused'), text: 'refused', tone: 'error' },
    { count: of('failed'), text: 'failed', tone: 'error' },
    { count: of('stopped'), text: 'stopped' },
  ]
}

/** v1's tally line: how the finished items came out; counts at zero are left out. */
export function CalculationTally({ items }: { items: CalculationItem[] }) {
  return (
    <span className="calc-tally">
      {partsOf(items)
        .filter((part) => part.count > 0)
        .map((part) => (
          <span key={part.text} className={part.tone === undefined ? '' : `is-${part.tone}`}>
            <b>{part.count}</b> {part.text}
          </span>
        ))}
    </span>
  )
}
