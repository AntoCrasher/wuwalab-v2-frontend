import type { RosterCharacter } from '@/lib/rosterTypes'
import { withKnownTeams, type V1List } from '@/lib/unmigrated'
import { useUrlFlag } from '@/ui'

/** v1's rotations as the tab lists them, and its switch to the teams that can be ported (`?portable=1`). */
export function useV1Teams(all: V1List, roster: RosterCharacter[]) {
  const [isOn, setOn] = useUrlFlag('portable')
  const portable = withKnownTeams(all, roster, true)
  return {
    v1: isOn ? portable : withKnownTeams(all, roster, false),
    portable: { isOn, count: portable.unmigrated.length, onToggle: () => setOn(!isOn) },
  }
}

export type PortableSwitch = ReturnType<typeof useV1Teams>['portable']
