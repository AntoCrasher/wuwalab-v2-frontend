import { mvText } from '@/lib/mvText'
import type { AbilityFrames, FrameHit } from '@/lib/frameTypes'
import { TermBadge } from '@/ui'
import type { FrameView } from './frameColumns'
import { HitLands } from './HitLands'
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
  view: FrameView
  ability: AbilityFrames
  isOn: boolean
  onHover: (on: boolean) => void
}

function HitLine({ hit, view, ability, isOn, onHover }: LineProps) {
  const subTypes = hit.subTypes ?? []
  const off = hit.lands === false
  return (
    <tr
      className={off ? 'is-off' : isOn ? 'is-on' : undefined}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
    >
      {view.hitSwitch !== undefined && <HitLands ability={ability} hit={hit} onSwitch={view.hitSwitch} />}
      <td>{frames(hit.at)}</td>
      <td>{hit.commit === null ? <span className="fd-dim">—</span> : frames(hit.commit)}</td>
      <td className="fd-mv">{mvText(hit.mv, hit.flat)}</td>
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
      <HitResources hit={hit} slots={view.slots} toughness={view.toughness} />
    </tr>
  )
}

/** v1's hit table: the chip columns hug the left, Subtype takes the slack, the numbers sit right as one cluster. */
type Props = {
  ability: AbilityFrames
  hits: FrameHit[]
  view: FrameView
  hover: TlHover
  onHover: (hover: TlHover) => void
}

export function FrameHits({ ability, hits, view, hover, onHover }: Props) {
  // the frame track draws the landed hits only: an off hit's place is not one of its points
  const landed = hits.filter((hit) => hit.lands !== false)
  return (
    <table className="fd-hits">
      <thead>
        <tr>
          {view.hitSwitch !== undefined && <th className="fd-left">Lands</th>}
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
        {hits.map((hit, index) => {
          const point = landed.indexOf(hit)
          return (
            <HitLine
              key={index}
              hit={hit}
              view={view}
              ability={ability}
              isOn={point >= 0 && hover?.hitIndex === point}
              onHover={(on) =>
                onHover(on && point >= 0 ? { frame: hit.at, hitIndex: point, kind: 'hit' } : null)
              }
            />
          )
        })}
      </tbody>
    </table>
  )
}
