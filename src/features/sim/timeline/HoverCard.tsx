import type { Picked } from '@/lib/sim/simPick'
import { renderEffect } from '@/lib/buffEffect'
import { stacksAt } from '@/lib/sim/simBuffNames'
import { clock } from '@/lib/sim/simTypes'
import { CharTooltip } from '@/ui'
import { frames } from '../simFormat'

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
  const early = input.at - input.down
  const fired = 'fired' in input ? (input.fired ?? null) : null
  const pressed = input.state !== 'swap'
  return {
    title: input.key === null ? 'No key' : `${input.key} key`,
    lines: [
      ['Event', EVENTS[input.state] ?? input.state],
      ...(pressed ? [['Key down', at(input.down)] as Line] : []),
      ...(fired === null
        ? []
        : [[input.state === 'hold' ? 'Hold registered' : 'Event in', at(fired)] as Line]),
      ...(fired !== null && input.at - fired >= 0.01
        ? [['Buffered for', `${frames(input.at - fired)}f`] as Line]
        : []),
      ['Came out', at(input.at)],
      ...(input.up === null ? [] : [['Key up', at(input.up)] as Line]),
      ...(early >= 0.01 && pressed
        ? [[input.state === 'hold' ? 'Held before' : 'Pressed early', `${frames(early)}f`] as Line]
        : []),
      ...(input.up === null || !pressed ? [] : [['Held for', `${frames(input.up - input.down)}f`] as Line]),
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
  const effect = picked.row.effect
  const stacks = stacksAt(picked.row, picked.frame)
  return {
    title: picked.row.label,
    lines: [
      ...(effect === undefined || effect.text === ''
        ? []
        : [['Effect', renderEffect(effect.text, stacks, effect.max)] as Line]),
      ...(picked.row.stacks === undefined || picked.row.stacks.length === 0
        ? []
        : [['Stacks', String(stacks)] as Line]),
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
