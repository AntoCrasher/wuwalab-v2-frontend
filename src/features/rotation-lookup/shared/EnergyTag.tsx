import { Badge, Tooltip } from '@/ui'
import type { LookupEnergy, LookupRow } from '../lookupTypes'
import { neededTotal } from '../rotations/rotationFigures'
import { characterOf, type Cast } from './cast'

function lineOf(energy: LookupEnergy, cast: Cast): string {
  const name = characterOf(cast, energy.character).railName
  if (energy.needed === null) {
    return `${name}: no Energy Regen fills a Liberation`
  }
  const need = `${name} needs ${(neededTotal(energy) / 100).toFixed(1)}% Energy Regen`
  return energy.publish === 'energyOutOfReach'
    ? `${need}: no build reaches it`
    : `${need}: more ER 3-costs than the build would wear`
}

/** What Publish says of the team's Energy Regen: a Liberation that puts an ER 3-cost on a build, or one no build fills. */
export function EnergyTag({ row, cast }: { row: LookupRow; cast: Cast }) {
  const marked = (row.energy ?? []).filter((one) => one.publish !== null)
  if (marked.length === 0) {
    return null
  }
  const beyond = marked.some((one) => one.publish === 'energyOutOfReach')
  return (
    <Tooltip content={marked.map((one) => lineOf(one, cast)).join('. ')} hasHoverIndication={false}>
      <Badge variant={beyond ? 'error' : 'orange'} label={beyond ? 'ER out of reach' : 'ER 3-cost'} />
    </Tooltip>
  )
}
