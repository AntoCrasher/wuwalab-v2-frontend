import type { Picked } from '@/lib/simPick'
import { clock } from '@/lib/simTypes'
import { CharTooltip } from '@/ui'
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

const EVENTS: Record<string, string> = {
  press: 'Press',
  hold: 'Hold',
  tap: 'Tap (press and release)',
  gate: 'No key event: the skill gate alone',
  swap: 'Swap press',
}

/** A row's input: its key, the event that gave the ability, when the key went down and when the event gave. */
function inputContent(input: Extract<Picked, { kind: 'input' }>['input']): { title: string; lines: Line[] } {
  const wait = input.at - input.down
  return {
    title: input.key === null ? 'No key' : `${input.key} key`,
    lines: [
      ['Event', EVENTS[input.state] ?? input.state],
      ...(input.state === 'swap' ? [] : [['Key down', at(input.down)] as Line]),
      ['Gave', at(input.at)],
      ...(wait >= 0.5 && input.state !== 'swap'
        ? [[input.state === 'hold' ? 'Held' : 'Waited', `${frames(wait)}f`] as Line]
        : []),
    ],
  }
}

function content(picked: Picked): { title: string; lines: Line[] } {
  if (picked.kind === 'input') {
    return inputContent(picked.input)
  }
  if (picked.kind === 'cast') {
    return { title: picked.cast.name, lines: castLines(picked) }
  }
  if (picked.kind === 'hit') {
    const [first] = picked.hits
    return {
      title: picked.hits.length === 1 ? `Hit · bullet ${first.bullet}` : `${picked.hits.length} hits`,
      lines: [
        ['At', at(first.at)],
        ...(picked.hits.length === 1
          ? [['Damage', String(first.damage)] as Line]
          : picked.hits.map((hit): Line => [`Bullet ${hit.bullet}`, String(hit.damage)])),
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
    <CharTooltip character={character} title={title} className="sim-tt" style={{ left: x + 14, top: y - 12 }}>
      {lines.map(([label, value]) => (
        <div key={label} className="sim-tt-row">
          <span className="sim-tt-label">{label}</span>
          <span className="sim-tt-value">{value}</span>
        </div>
      ))}
    </CharTooltip>
  )
}
