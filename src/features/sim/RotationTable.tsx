import type { SimRow, SimTimeline } from '@/lib/simTypes'
import { RotationRow } from './RotationRow'
import { castsOfRow, hitsOfRow } from './simFormat'
import { SkillCell } from './SkillCell'
import { useRowDrag } from './useRowDrag'

type Props = {
  rows: SimRow[]
  names: string[]
  timeline: SimTimeline | null
  character: { label: string; color: string }
  onChange: (rows: SimRow[]) => void
}

const HEADS = ['#', 'Character', 'Skill', 'Not before', 'Time', 'Length', 'Ended by', 'Hits', '']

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
        <RotationRow
          key={`${index} ${row.name}`}
          row={row}
          index={index}
          casts={castsOfRow(timeline, index)}
          hits={hitsOfRow(timeline, index)}
          character={character}
          names={names}
          onSet={(next) => onChange(rows.map((one, at) => (at === index ? next : one)))}
          onRemove={() => onChange(rows.filter((_, at) => at !== index))}
          drag={{ className: drag.rowClass(index), handle: drag.handle(index), target: drag.target(index) }}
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
