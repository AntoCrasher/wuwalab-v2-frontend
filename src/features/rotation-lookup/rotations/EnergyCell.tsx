import type { CSSProperties } from 'react'
import type { SiteCharacter } from '@/lib/siteCharacter'
import { Tooltip } from '@/ui'
import type { LookupEnergy } from '../lookupTypes'
import { neededTotal, ROLL_CAP, rollsOf } from './rotationFigures'

const percent = (units: number) => `${(units / 100).toFixed(1)}%`
const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`

function planOf({ needed }: LookupEnergy, rolls: number | null): string {
  if (needed === null || rolls === null) {
    return 'no Regen pays'
  }
  return rolls === 0 ? 'no echo ER' : `+${percent(needed)} · ${plural(rolls, 'roll')}`
}

function hintOf(energy: LookupEnergy): string {
  const build = `Average build: ${percent(energy.total)}, with ${plural(energy.mains, 'ER 3-cost')} and ${plural(energy.rolls, 'ER roll')}`
  return `${plural(energy.casts, 'Liberation')}. ${build}${energy.short ? ', not enough' : ''}`
}

type Props = { member: SiteCharacter | undefined; energy: LookupEnergy | undefined }

/** v1's Energy view cell: what the member's Liberations need, what the echoes must add, and the ER rolls that takes. */
export function EnergyCell({ member, energy }: Props) {
  if (member === undefined) {
    return null
  }
  if (energy === undefined) {
    return <span className="lookup-energy is-empty">—</span>
  }
  if (energy.casts === 0) {
    return (
      <span className="lookup-energy is-none" style={{ '--er-color': member.color } as CSSProperties}>
        <span className="lookup-energy-name">{member.railName}</span>
        <span className="lookup-energy-plan">no Liberation</span>
      </span>
    )
  }
  const rolls = rollsOf(energy)
  const tone = rolls === null || energy.short ? ' is-short' : rolls > ROLL_CAP ? ' is-over' : ''
  return (
    <Tooltip content={hintOf(energy)} hasHoverIndication={false}>
      <span className={`lookup-energy${tone}`} style={{ '--er-color': member.color } as CSSProperties}>
        <span className="lookup-energy-name">{member.railName}</span>
        <span className="lookup-energy-needs">
          {rolls === null ? "can't fill" : percent(neededTotal(energy))}
        </span>
        <span className="lookup-energy-plan">{planOf(energy, rolls)}</span>
      </span>
    </Tooltip>
  )
}
