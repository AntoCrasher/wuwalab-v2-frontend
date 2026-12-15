import { rowLabel } from '@/lib/sim/rowNames'
import type { SimRow } from '@/lib/sim/simTypes'
import { RotationDescription } from '@/ui'
import type { RotationInfo } from '../save/rotationInfo'
import { memberOf, type Member } from '../simTeam'
import { revealRows } from '../table/revealRows'
import './description.css'

export type DescribedRotation = { rows: SimRow[]; team: Member[]; publishedAt: string | null }

type Props = DescribedRotation & {
  info: RotationInfo
  /** a row link pressed, by the table's numbers; none: scrolls to the rows */
  onPick?: (from: number, to?: number) => void
}

/** The text as readers will see it, its row links into the table beside it. */
export function DescriptionPreview({ info, rows, team, publishedAt, onPick = revealRows }: Props) {
  const rowOf = (number: number) => {
    const row = rows[number - 1]
    const member = row === undefined ? null : memberOf(team, row.character)
    return row === undefined || row.ability === null || !member
      ? null
      : { name: rowLabel(member.names, row.ability), color: member.color }
  }
  return (
    <RotationDescription
      text={info.description}
      empty="Nothing written yet."
      head={{
        title: info.extraInfo,
        difficulty: info.type,
        team: team.map(({ label, color }) => ({ name: label, color })),
        publishedAt,
        authors: info.authors,
      }}
      context={{
        rowOf,
        onPick,
        names: team.flatMap(({ label, short, color }) => [
          { name: label, color },
          { name: short, color },
        ]),
      }}
    />
  )
}
