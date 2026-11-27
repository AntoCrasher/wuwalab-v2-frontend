import type { AbilityFrames } from '@/lib/frameTypes'
import { TermBadge } from '@/ui'
import { frames } from '../frames/frameFormat'
import type { TlHover } from '../frames/timelinePoints'

type Props = { ability: AbilityFrames; hover: TlHover; onHover: (hover: TlHover) => void }

/**
 * The cancel editor's hit list, in the hit table's look: each hit's frame, the frame it was committed (from there a
 * cancel no longer loses it), its MV and type. Pointing at a hit lights it on the track, and the other way round.
 */
export function CancelHits({ ability, hover, onHover }: Props) {
  const hits = ability.hits ?? []
  if (hits.length === 0) {
    return <div className="fd-meta">no hits</div>
  }
  return (
    <table className="fd-hits">
      <thead>
        <tr>
          <th>#</th>
          <th>Frame</th>
          <th>Commit</th>
          <th>MV</th>
          <th className="fd-left fd-fill">Type</th>
        </tr>
      </thead>
      <tbody>
        {hits.map((hit, index) => (
          <tr
            key={index}
            className={hover?.hitIndex === index ? 'is-on' : undefined}
            onMouseEnter={() => onHover({ frame: hit.at, hitIndex: index, kind: 'hit' })}
            onMouseLeave={() => onHover(null)}
          >
            <td>{index + 1}</td>
            <td>{frames(hit.at)}</td>
            <td>{hit.commit === null ? <span className="fd-dim">—</span> : frames(hit.commit)}</td>
            <td className="fd-mv">
              {hit.mv === null || hit.mv === undefined ? '—' : `${hit.mv.toFixed(2)}%`}
            </td>
            <td className="fd-left fd-fill">
              <TermBadge list="damage_type" id={hit.type} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
