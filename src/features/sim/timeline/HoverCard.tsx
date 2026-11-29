import type { Picked } from '@/lib/sim/simPick'
import { renderEffect } from '@/lib/buffEffect'
import { stacksAt } from '@/lib/sim/simBuffNames'
import { CharTooltip } from '@/ui'
import { atText, frameText } from './cardFormat'

/** Every pick but hits and casts: those go to HitCard and CastCard. */
type NotHit = Exclude<Picked, { kind: 'hit' } | { kind: 'cast' }>

type Props = { picked: NotHit; character: { label: string; color: string }; x: number; y: number }
type Line = [string, string]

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
      ...(pressed ? [['Key down', atText(input.down)] as Line] : []),
      ...(fired === null
        ? []
        : [[input.state === 'hold' ? 'Hold registered' : 'Event in', atText(fired)] as Line]),
      ...(fired !== null && input.at - fired >= 0.01
        ? [['Buffered for', frameText(input.at - fired)] as Line]
        : []),
      ['Came out', atText(input.at)],
      ...(input.up === null ? [] : [['Key up', atText(input.up)] as Line]),
      ...(early >= 0.01 && pressed
        ? [[input.state === 'hold' ? 'Held before' : 'Pressed early', frameText(early)] as Line]
        : []),
      ...(input.up === null || !pressed ? [] : [['Held for', frameText(input.up - input.down)] as Line]),
    ],
  }
}

/** A landing into the roll: where it starts, when its jump exit opens, how long a montage holds it frozen. */
function rollContent(roll: Extract<Picked, { kind: 'roll' }>['roll']): { title: string; lines: Line[] } {
  const frozen = roll.frozen.reduce((sum, [from, to]) => sum + to - from, 0)
  return {
    title: 'Land roll',
    lines: [
      ['Landed', atText(roll.start)],
      ['Jump exit opens', roll.jumpExit === null ? 'never: the roll ended first' : atText(roll.jumpExit)],
      ...roll.frozen.map(([from, to]): Line => ['Frozen', `${atText(from)} to ${atText(to)}`]),
      ['Frozen for', frameText(frozen)],
      ['Ends', atText(roll.end)],
    ],
  }
}

function content(picked: NotHit): { title: string; lines: Line[] } {
  if (picked.kind === 'input') {
    return inputContent(picked.input)
  }
  if (picked.kind === 'roll') {
    return rollContent(picked.roll)
  }
  if (picked.kind === 'scale') {
    const scale = picked.scale
    return {
      title: 'Time scale',
      lines: [
        ['Value', scale.value.toFixed(4)],
        ['From', atText(scale.start)],
        ['To', atText(scale.end)],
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
      ['From', atText(start)],
      ['To', atText(end)],
      ['Length', frameText(end - start)],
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
