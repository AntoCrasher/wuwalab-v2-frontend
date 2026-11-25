import type { SimRow, SimTimeline } from '@/lib/simTypes'
import { EmptyRow } from './EmptyRow'
import { RotationRow } from './RotationRow'
import { RotationSubRow } from './RotationSubRow'
import { cancelOf, castsOfRow, errorsOfRow, hitsOfRow, startOf, subRowsOf, swapOf } from './simFormat'
import { memberOf, type Member } from './simTeam'
import { useRowDrag } from './useRowDrag'

type Props = {
  rows: SimRow[]
  /** the characters the rows can be for: the team's */
  team: Member[]
  timeline: SimTimeline | null
  onChange: (rows: SimRow[]) => void
}

type GroupProps = Props & { index: number; drag: ReturnType<typeof useRowDrag> }

const HEADS = ['#', 'Character', 'Skill', 'SwapF', 'CancelF', 'Time', 'Length', 'Ended by', 'Hits', '']

/** A row for a character that is not on the team: shown by its id, uncolored, with nothing to pick. */
function missing(id: number): Member {
  return { id, label: String(id), color: '#8c8f99', icon: null, element: 0, weaponType: 0, names: [] }
}

/** One rotation row, then a "↳" sub-row per side skill it set off. */
function RowGroup({ rows, index, team, timeline, drag, onChange }: GroupProps) {
  const row = rows[index]
  if (row === undefined) {
    return null
  }
  const member = memberOf(team, row.character) ?? missing(row.character)
  const casts = castsOfRow(timeline, index)
  const skillLevel = timeline?.skillLevel ?? 0
  return (
    <>
      <RotationRow
        row={row}
        index={index}
        casts={casts}
        stops={timeline?.stops ?? []}
        hits={hitsOfRow(timeline, index)}
        errors={errorsOfRow(timeline, index)}
        swap={swapOf(rows, index, timeline)}
        cancel={cancelOf(rows, index, timeline)}
        skillLevel={skillLevel}
        member={member}
        team={team}
        onSet={(next) => onChange(rows.map((one, at) => (at === index ? next : one)))}
        onRemove={() => onChange(rows.filter((_, at) => at !== index))}
        drag={{ className: drag.rowClass(index), handle: drag.handle(index), target: drag.target(index) }}
      />
      {subRowsOf(timeline, index).map((sub) => (
        <RotationSubRow
          key={sub.label}
          label={sub.label}
          hits={sub.hits}
          start={startOf(casts)}
          character={member}
          skillLevel={skillLevel}
        />
      ))}
    </>
  )
}

export function RotationTable({ rows, team, timeline, onChange }: Props) {
  const drag = useRowDrag(rows, onChange)

  return (
    <div className="rot-table-wrap">
      <div className="rot-header">
        {HEADS.map((head, index) => (
          <span key={`${index} ${head}`} className="rot-th">
            {head}
          </span>
        ))}
      </div>
      {rows.map((row, index) => (
        <RowGroup
          key={`${index} ${row.character} ${row.name}`}
          rows={rows}
          index={index}
          team={team}
          timeline={timeline}
          drag={drag}
          onChange={onChange}
        />
      ))}
      {team.length > 0 && <EmptyRow key={rows.length} rows={rows} team={team} onChange={onChange} />}
    </div>
  )
}
