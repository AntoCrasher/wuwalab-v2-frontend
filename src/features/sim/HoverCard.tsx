import type { Picked } from '@/lib/simPick'
import { clock } from '@/lib/simTypes'
import { frames } from './simFormat'

type Props = { picked: Picked; character: { label: string; color: string }; x: number; y: number }
type Line = [string, string]

function at(frame: number): string {
  return `${clock(frame)} · ${frames(frame)}f`
}

function castLines(picked: Extract<Picked, { kind: 'cast' }>): Line[] {
  const cast = picked.cast
  return [
    ['Start', at(cast.start)],
    ['End', `${at(cast.end)} · ${cast.ended}`],
    ['Length', `${frames(cast.end - cast.start)}f`],
    ['On its own', at(cast.naturalEnd)],
    ...cast.chains.map(([open, close]): Line => ['Next attack', `${frames(open)}f – ${frames(close)}f`]),
    ...(cast.endSkill === null ? [] : [['EndSkill', at(cast.endSkill)] as Line]),
    ...cast.priority.map(([frame, value]): Line => [`Priority ${value}`, at(frame)]),
  ]
}

function content(picked: Picked): { title: string; lines: Line[] } {
  if (picked.kind === 'cast') {
    return { title: picked.cast.name, lines: castLines(picked) }
  }
  if (picked.kind === 'hit') {
    const hit = picked.hit
    return {
      title: `Hit · bullet ${hit.bullet}`,
      lines: [
        ['At', at(hit.at)],
        ['Damage', String(hit.damage)],
      ],
    }
  }
  if (picked.kind === 'scale') {
    const scale = picked.scale
    return {
      title: 'Time scale',
      lines: [
        ['Value', scale.value.toFixed(4)],
        ['From', at(scale.start)],
        ['To', at(scale.end)],
      ],
    }
  }
  const [start, end] = picked.span
  return {
    title: picked.row.label,
    lines: [
      ['From', at(start)],
      ['To', at(end)],
      ['Length', `${frames(end - start)}f`],
    ],
  }
}

export function HoverCard({ picked, character, x, y }: Props) {
  const { title, lines } = content(picked)

  return (
    <div className="sim-tt" style={{ left: x + 14, top: y - 12 }}>
      <div className="sim-tt-head">
        <span className="sim-tt-char" style={{ color: character.color }}>
          {character.label}
        </span>
        <span className="sim-tt-ability">{title}</span>
      </div>
      {lines.map(([label, value]) => (
        <div key={label} className="sim-tt-row">
          <span className="sim-tt-label">{label}</span>
          <span className="sim-tt-value">{value}</span>
        </div>
      ))}
    </div>
  )
}
