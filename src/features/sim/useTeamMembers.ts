import { useMemo } from 'react'
import type { CharacterBuild } from '@/lib/sim/simBuild'
import type { SimEcho } from '@/lib/sim/simEchoes'
import type { LaneSlot } from '@/lib/sim/simLayout'
import { memberOf, withEcho, type Member } from './simTeam'

/** The team's slots, an open one null, and each member's build. */
type Picked = { team: (number | null)[]; builds: Map<number, CharacterBuild> }

/** The team's members in slot order, each one's rows naming its main echo's too. */
export function useTeamMembers({ team, builds }: Picked, roster: Member[], echoes: SimEcho[]): Member[] {
  return useMemo(
    () =>
      team.flatMap((id) => {
        const member = id === null ? undefined : memberOf(roster, id)
        const echo = echoes.find((one) => one.id === (id === null ? null : builds.get(id)?.echo))
        return member === undefined ? [] : [withEcho(member, echo)]
      }),
    [team, roster, builds, echoes],
  )
}

/** The timeline's lanes: the team's slots, an open one null. */
export function useSlots({ team }: Pick<Picked, 'team'>, roster: Member[]): LaneSlot[] {
  return useMemo(
    () => team.map((id) => (id === null ? null : (memberOf(roster, id) ?? null))),
    [team, roster],
  )
}
