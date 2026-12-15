import { Tooltip } from '@/ui'
import type { LookupRow } from '../lookupTypes'
import { whole } from './rotationFigures'

/** The current copy's damage; orange when it was edited since it was published, whose damage the hover shows. */
export function DamageCell({ row }: { row: LookupRow }) {
  const damage = whole(row.result?.totalDamage)
  if (row.state !== 'edited') {
    return <span className="lookup-mono">{damage}</span>
  }
  return (
    <Tooltip content={`Published: ${whole(row.publishedResult?.totalDamage)}`} hasHoverIndication={false}>
      <span className="lookup-mono lookup-edited">{damage}</span>
    </Tooltip>
  )
}
