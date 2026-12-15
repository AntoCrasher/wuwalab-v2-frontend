import type { ReactNode } from 'react'
import { problemsOf, type CalculationItem } from '@/lib/calculations'

type Props = { items: CalculationItem[]; nameOf: (id: number) => ReactNode }

const TONES: Partial<Record<CalculationItem['state'], string>> = {
  failed: 'calc-problem calc-problem--error',
  refused: 'calc-problem calc-problem--error',
}

/** The items with something to read: what failed, was refused or waits to be confirmed, and notes on what went through. */
export function CalculationProblems({ items, nameOf }: Props) {
  const shown = items
    .map((item) => ({ item, problems: problemsOf(item) }))
    .filter((one) => one.problems.length > 0)
  if (shown.length === 0) {
    return null
  }
  return (
    <ul className="calc-problems">
      {shown.map(({ item, problems }) => (
        <li key={item.rotationId} className={TONES[item.state] ?? 'calc-problem'}>
          <span className="calc-problem-name">{nameOf(item.rotationId)}</span>
          <span className="calc-problem-lines">
            {problems.map((problem, at) => (
              <span key={at}>
                <span className="calc-problem-head">{problem.head}</span> {problem.text}
              </span>
            ))}
          </span>
        </li>
      ))}
    </ul>
  )
}
