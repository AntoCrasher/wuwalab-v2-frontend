import type { CSSProperties } from 'react'
import { lineText, statLabel, tierText, type EchoOptions } from '@/lib/echo/echoOptions'
import { COSTS, type EchoSet, type EchoSlot, type EchoSubstat } from '@/lib/echo/echoSet'
import { ChoiceIcon } from './EchoChoice'
import { band } from './substatBand'
import './echoSet.css'

type Named = { name: string; icon: string | null }

/** One of the five substats; an empty one keeps its place, so every echo's rows stay in the set's order. */
function Substat({ sub, options }: { sub: EchoSubstat | null; options: EchoOptions }) {
  if (sub === null) {
    return (
      <div className="echo-sub-row">
        <span className="echo-text echo-sub-input is-empty">—</span>
        <span className="echo-stat-val echo-sub-val is-empty">—</span>
      </div>
    )
  }
  const [stat, tier] = sub
  const option = options.substats.find((one) => one.stat === stat)
  return (
    <div
      className="echo-sub-row"
      data-band={option === undefined ? undefined : band(tier, option.tiers.length)}
    >
      <span className="echo-text echo-sub-input">{statLabel(stat)}</span>
      <span className="echo-stat-val echo-sub-val">{option === undefined ? '' : tierText(option, tier)}</span>
    </div>
  )
}

/** The main stat and its cost's fixed second line. */
function MainLines({ slot, options }: { slot: EchoSlot; options: EchoOptions }) {
  const option = options.mainStats.find((one) => one.cost === slot.cost && one.stat === slot.main)
  if (option === undefined) {
    return null
  }
  const { second } = option
  return (
    <>
      <div className="echo-main-row">
        <span className="echo-text">{statLabel(option.stat)}</span>
        <span className="echo-stat-val">{lineText(option.main)}</span>
      </div>
      <div className="echo-secondary">
        <span className="echo-text echo-secondary-input">
          {statLabel(second.percent ? second.attribute + 10000 : second.attribute)}
        </span>
        <span className="echo-stat-val">{lineText(second)}</span>
      </div>
    </>
  )
}

/** The three costs, the echo's own marked. */
function Costs({ current }: { current: number | null }) {
  return (
    <div className="echo-cost-picker">
      {COSTS.map((cost) => (
        <span key={cost} className={cost === current ? 'echo-cost-btn is-active' : 'echo-cost-btn'}>
          {cost}
        </span>
      ))}
    </div>
  )
}

type CardProps = { slot: EchoSlot | null; main: Named | null; options: EchoOptions }

function Card({ slot, main, options }: CardProps) {
  if (slot === null) {
    return (
      <div className="echo-box is-empty">
        <Costs current={null} />
      </div>
    )
  }
  const sonata = options.sonatas.find((one) => one.id === slot.sonata)
  return (
    <div className="echo-box">
      <Costs current={slot.cost} />
      <div className="echo-icon-row echo-sonata-row">
        <ChoiceIcon icon={sonata?.icon ?? null} />
        <span className="echo-text echo-sonata-input">{sonata?.name ?? '—'}</span>
      </div>
      <div className="echo-name-wrap">
        {main !== null && (
          <div className="echo-icon-row echo-name-row">
            <ChoiceIcon icon={main.icon} />
            <span className="echo-text echo-name-view">{main.name}</span>
          </div>
        )}
      </div>
      <MainLines slot={slot} options={options} />
      <div className="echo-subs">
        {slot.substats.map((sub, at) => (
          <Substat key={at} sub={sub} options={options} />
        ))}
      </div>
    </div>
  )
}

type Props = {
  set: EchoSet
  options: EchoOptions
  /** the main echo, named on the first card; null: none */
  main: Named | null
  /** the character's color, on the line under each card's header */
  color: string
}

/** A character's five echoes as `EchoSetEditor` draws them, to read only. */
export function EchoSetView({ set, options, main, color }: Props) {
  return (
    <div className="echo-boxes is-view" style={{ '--char-color': color } as CSSProperties}>
      {set.map((slot, index) => (
        <Card key={index} slot={slot} main={index === 0 ? main : null} options={options} />
      ))}
    </div>
  )
}
