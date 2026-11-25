import type { SimRow, SimTimeline } from '@/lib/simTypes'
import { RotationRow } from './RotationRow'
import { RotationSubRow } from './RotationSubRow'
import { castsOfRow, hitsOfRow, startOf, subRowsOf } from './simFormat'
import { SkillCell } from './SkillCell'
import { useRowDrag } from './useRowDrag'

type Props = {
  rows: SimRow[]
  names: string[]
  timeline: SimTimeline | null
  character: { label: string; color: string }
  onChange: (rows: SimRow[]) => void
}

type GroupProps = Omit<Props, 'onChange'> & {
  index: number
  drag: ReturnType<typeof useRowDrag>
  onChange: (rows: SimRow[]) => void
}

const HEADS = ['#', 'Character', 'Skill', 'Not before', 'Time', 'Length', 'Ended by', 'Hits', '']

/** One rotation row, then a "↳" sub-row per side skill it set off. */
function RowGroup({ rows, index, names, timeline, character, drag, onChange }: GroupProps) {
  const row = rows[index]
  if (row === undefined) {
    return null
  }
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
        skillLevel={skillLevel}
        character={character}
        names={names}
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
          character={character}
          skillLevel={skillLevel}
        />
      ))}
    </>
  )
}

export function RotationTable({ rows, names, timeline, character, onChange }: Props) {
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
          key={`${index} ${row.name}`}
          rows={rows}
          index={index}
          names={names}
          timeline={timeline}
          character={character}
          drag={drag}
          onChange={onChange}
        />
      ))}
      <div className="rot-row rot-row--empty">
        <div className="rot-td rot-col-num">{rows.length + 1}</div>
        <div className="rot-td rot-col-char">
          <span className="rot-char-name is-empty">—</span>
        </div>
        <SkillCell
          key={rows.length}
          value={null}
          names={names}
          onPick={(name) => onChange([...rows, { name, notBefore: null }])}
        />
      </div>
    </div>
  )
}
