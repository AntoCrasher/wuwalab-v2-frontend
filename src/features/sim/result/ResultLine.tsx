import type { ReactNode } from 'react'
import { EditorCard } from '@/ui'
import type { SimDamageTypes } from '@/lib/sim/simTypes'
import { ResultTypes } from './ResultTypes'
import { damageText, shareText } from './resultFormat'

type Props = {
  color: string
  name: string
  line: { damage: number; share: number; types: SimDamageTypes }
  extra?: ReactNode
  open: boolean
  onToggle: () => void
}

/** One line of the result: its damage and share, opening to its damage types. */
export function ResultLine({ color, name, line, extra, open, onToggle }: Props) {
  return (
    <EditorCard
      color={color}
      name={name}
      tags={<span className="sim-result-share">{shareText(line.share)}</span>}
      count={
        <>
          {damageText(line.damage)}
          {extra}
        </>
      }
      open={open}
      onToggle={onToggle}
    >
      <ResultTypes types={line.types} damage={line.damage} />
    </EditorCard>
  )
}
