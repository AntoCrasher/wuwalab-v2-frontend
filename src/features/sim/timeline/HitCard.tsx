import { useContext } from 'react'
import type { SimHit, SimTimeline } from '@/lib/sim/simTypes'
import { CharTooltip, TermBadge, useBuffNames } from '@/ui'
import { subLabel } from '../simFormat'
import { damageText } from '../hits/hitBreakdownFormat'
import { AvgCritContext } from '../table/avgCrit'
import { damageOf, groupHits, LIST_LIMIT, hitSpan, sumOf, typeLines, type HitGroup } from './hitGroups'
import { frameText } from './cardFormat'
import './hitCard.css'

type Props = {
  hits: SimHit[]
  timeline: SimTimeline
  character: { label: string; color: string }
  x: number
  y: number
}

function HitLine({ label, type, damage }: { label: string; type: number | null; damage: number }) {
  return (
    <div className="hit-card-line">
      <span className="hit-card-at">{label}</span>
      <span className="hit-card-type">
        <TermBadge list="damage_type" id={type} />
      </span>
      <span className="hit-card-dmg">{damageText(damage)}</span>
    </div>
  )
}

/** A short group lists each hit; a long one counts its hits by damage type. */
function GroupLines({ group, average }: { group: HitGroup; average: boolean }) {
  if (group.hits.length <= LIST_LIMIT) {
    return group.hits.map((hit, index) => (
      <HitLine
        key={`${hit.at} ${hit.bullet} ${index}`}
        label={frameText(hit.at)}
        type={hit.type}
        damage={damageOf(hit, average)}
      />
    ))
  }
  return typeLines(group.hits, average).map((line) => (
    <HitLine
      key={line.type ?? 'none'}
      label={`${line.count} × ${frameText(line.first)}–${frameText(line.last)}`}
      type={line.type}
      damage={line.damage}
    />
  ))
}

function GroupHead({ group, average }: { group: HitGroup; average: boolean }) {
  const count = group.hits.length
  return (
    <div className="hit-card-group">
      <span className="hit-card-name">{group.name}</span>
      <span className="hit-card-count">{count === 1 ? '1 hit' : `${count} hits`}</span>
      <span className="hit-card-sub">{damageText(sumOf(group.hits, average))}</span>
    </div>
  )
}

/**
 * v1's timeline hit tooltip: the hits within reach of the pointer, by ability (its name, hit count and damage), each
 * hit's frame, damage type and damage; a long group by damage type; the total under them.
 */
export function HitCard({ hits, timeline, character, x, y }: Props) {
  const average = useContext(AvgCritContext)
  const names = useBuffNames()
  const groups = groupHits(timeline, hits).map((group) => ({ ...group, name: subLabel(group.name, names) }))
  const single = groups.length === 1 ? groups[0] : undefined
  return (
    <CharTooltip
      character={character}
      title={single?.name ?? `${groups.length} abilities`}
      aside={<span className="sim-tt-span">{hitSpan(groups.flatMap((group) => group.hits))}</span>}
      className="sim-tt hit-card"
      style={{ left: x + 14, top: y - 12 }}
    >
      {groups.map((group) => (
        <div key={`${group.name} ${group.hits[0]?.at}`} className="hit-card-block">
          {single === undefined && <GroupHead group={group} average={average} />}
          <GroupLines group={group} average={average} />
        </div>
      ))}
      {hits.length > 1 && (
        <div className="hit-card-total">
          <span>Total</span>
          <span className="hit-card-dmg">{damageText(sumOf(hits, average))}</span>
        </div>
      )}
    </CharTooltip>
  )
}
