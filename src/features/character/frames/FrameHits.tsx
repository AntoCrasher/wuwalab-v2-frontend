import type { FrameHit } from '@/lib/frameTypes'
import { TermBadge } from '@/ui'
import type { FrameView } from './frameColumns'
import type { TlHover } from './timelinePoints'
import { frames, units } from './frameFormat'

/** v1's Raw: zero dim, a take red with a true minus, else in the column's tone. */
export function Raw({ value, tone }: { value: number | null | undefined; tone: string }) {
  const amount = value ?? 0
  if (amount === 0) {
    return <span className="fd-dim">0</span>
  }
  return (
    <span
      className={amount < 0 ? 'fd-neg' : tone}
    >{`${amount < 0 ? '−' : ''}${units(Math.abs(amount))}`}</span>
  )
}

/** The hit's resource cells: Concerto, Energy, Off-Tune, Toughness when shown, the forte gauges. */
function HitResources({ hit, slots, toughness }: { hit: FrameHit; slots: number[]; toughness: boolean }) {
  return (
    <>
      <td>
        <Raw value={hit.concerto} tone="fd-concerto" />
      </td>
      <td>
        <Raw value={hit.energy} tone="fd-energy" />
      </td>
      <td>
        <Raw value={hit.offTune} tone="fd-offtune" />
      </td>
      {toughness && (
        <td>
          <Raw value={hit.toughness} tone="fd-toughness" />
        </td>
      )}
      {slots.map((slot) => (
        <td key={slot}>
          <Raw value={hit.specialEnergy?.[slot - 1]} tone="fd-forte" />
        </td>
      ))}
    </>
  )
}

type LineProps = {
  hit: FrameHit
  slots: number[]
  toughness: boolean
  isOn: boolean
  onHover: (on: boolean) => void
}

function HitLine({ hit, slots, toughness, isOn, onHover }: LineProps) {
  const subTypes = hit.subTypes ?? []
  return (
    <tr
      className={isOn ? 'is-on' : undefined}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
    >
      <td>{frames(hit.at)}</td>
      <td>{hit.commit === null ? <span className="fd-dim">—</span> : frames(hit.commit)}</td>
      <td className="fd-mv">{hit.mv === null || hit.mv === undefined ? '—' : `${hit.mv.toFixed(2)}%`}</td>
      <td className="fd-left">
        <TermBadge list="scaling" id={hit.scaling} />
      </td>
      <td className="fd-left">
        <TermBadge list="element" id={hit.element} />
      </td>
      <td className="fd-left">
        <TermBadge list="damage_type" id={hit.type} />
      </td>
      <td className="fd-left fd-fill">
        <span className="fd-badges">
          {subTypes.length === 0 ? (
            <span className="fd-dim">—</span>
          ) : (
            subTypes.map((id) => <TermBadge key={id} list="damage_subtype" id={id} />)
          )}
        </span>
      </td>
      <HitResources hit={hit} slots={slots} toughness={toughness} />
    </tr>
  )
}

/** v1's hit table: the chip columns hug the left, Subtype takes the slack, the numbers sit right as one cluster. */
type Props = { hits: FrameHit[]; view: FrameView; hover: TlHover; onHover: (hover: TlHover) => void }

export function FrameHits({ hits, view, hover, onHover }: Props) {
  return (
    <table className="fd-hits">
      <thead>
        <tr>
          <th>Frame</th>
          <th>Commit</th>
          <th>MV</th>
          <th className="fd-left">Scaling</th>
          <th className="fd-left">Attribute</th>
          <th className="fd-left">Type</th>
          <th className="fd-left fd-fill">Subtype</th>
          <th>Concerto</th>
          <th>Energy</th>
          <th>Off-Tune</th>
          {view.toughness && <th>Toughness</th>}
          {view.slots.map((slot) => (
            <th key={slot}>F{slot}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {hits.map((hit, index) => (
          <HitLine
            key={index}
            hit={hit}
            slots={view.slots}
            toughness={view.toughness}
            isOn={hover?.hitIndex === index}
            onHover={(on) => onHover(on ? { frame: hit.at, hitIndex: index, kind: 'hit' } : null)}
          />
        ))}
      </tbody>
    </table>
  )
}
