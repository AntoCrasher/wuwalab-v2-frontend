import { rowLabel } from '@/lib/sim/rowNames'
import type { SimRow } from '@/lib/sim/simTypes'
import { RotationDescription, Tab, TabList, TextArea, useUrlParam } from '@/ui'
import type { RotationInfo } from '../save/rotationInfo'
import { memberOf, type Member } from '../simTeam'
import { revealRows } from '../table/revealRows'
import { DescriptionHelp } from './DescriptionHelp'
import './description.css'

const DESCRIPTION_MAX = 20_000

type Mode = 'write' | 'preview'
const MODES: readonly Mode[] = ['write', 'preview']

export type DescribedRotation = { rows: SimRow[]; team: Member[]; publishedAt: string | null }

type Props = DescribedRotation & { info: RotationInfo; onChange: (description: string) => void }

/** The text as readers will see it, its row links into the table beside it. */
function Preview({ info, rows, team, publishedAt }: Omit<Props, 'onChange'>) {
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
      }}
      context={{
        rowOf,
        onPick: revealRows,
        names: team.flatMap(({ label, short, color }) => [
          { name: label, color },
          { name: short, color },
        ]),
      }}
    />
  )
}

/** v1's description: written as plain text with a little formatting, or previewed (`?desc=preview`). */
export function DescriptionField({ onChange, ...shown }: Props) {
  const [mode, setMode] = useUrlParam<Mode>('desc', 'write', MODES)
  return (
    <section>
      <div className="desc-tabs">
        <span className="field-label">Description</span>
        <TabList value={mode} onChange={(next) => setMode(next as Mode)} size="sm" hasDivider={false}>
          <Tab value="write" label="Write" />
          <Tab value="preview" label="Preview" />
        </TabList>
        <DescriptionHelp />
      </div>
      {mode === 'preview' ? (
        <Preview {...shown} />
      ) : (
        <div className="desc-input">
          <TextArea
            label="Description"
            isLabelHidden
            width="100%"
            rows={14}
            maxLength={DESCRIPTION_MAX}
            htmlMaxLength={DESCRIPTION_MAX}
            placeholder="Explain the rotation. A blank line starts a new paragraph; #12 links row 12."
            value={shown.info.description}
            onChange={onChange}
          />
        </div>
      )}
    </section>
  )
}
