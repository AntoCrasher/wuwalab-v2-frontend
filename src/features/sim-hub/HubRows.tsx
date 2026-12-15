import type { ComponentProps } from 'react'
import { HubRotationRow } from './HubRotationRow'
import { HubTeamHeader } from './HubTeamHeader'
import type { HubComp } from './simHubFormat'

type Props = {
  comps: HubComp[]
  /** what every row gets alike */
  row: Omit<ComponentProps<typeof HubRotationRow>, 'rotation' | 'busy'>
  busyId: number | null
}

/** The shown rotations under their teams. */
export function HubRows({ comps, row, busyId }: Props) {
  return comps.map(({ key, team, rows }) => (
    <div key={key}>
      <HubTeamHeader team={team} />
      {rows.map((rotation) => (
        <HubRotationRow key={rotation.id} rotation={rotation} busy={busyId === rotation.id} {...row} />
      ))}
    </div>
  ))
}
