import { useMemo } from 'react'
import type { SimCharacter } from '@/lib/sim/simTypes'
import { useTerms } from '@/ui'
import { rosterOf } from '../simTeam'
import { withRowIds } from '../useRowIds'
import type { Lists } from '../useSimLists'
import { useSlots, useTeamMembers } from '../useTeamMembers'
import { wearing, type Mix } from './published'
import type { OpenRotation } from './usePublished'

type Input = { opened: OpenRotation; characters: SimCharacter[]; lists: Lists; mix: Mix }

/** The published contents as the parts of the sim take them, the team wearing the mix's echoes. */
export function useContents({ opened, characters, lists, mix }: Input) {
  const { published, contents } = opened
  const { lists: terms } = useTerms()
  const roster = useMemo(() => rosterOf(characters, terms), [characters, terms])
  const builds = useMemo(() => wearing(contents, published, mix), [contents, published, mix])
  const team = useTeamMembers(contents, roster, lists.echoes)
  const rows = useMemo(() => withRowIds(contents.rows, team), [contents, team])
  return { loop: contents.loop, builds, team, rows, slots: useSlots(contents, roster) }
}
