import { useMemo } from 'react'
import type { SiteCharacter } from '@/lib/siteCharacter'
import type { V1List } from '@/lib/unmigrated'
import { HUB_TABS, buildComps, ofTab, pickedRows, type HubRotation, type HubTab } from './simHubFormat'
import { ofPick, v1CompsOf } from './unmigrated/v1Picks'
import { useHubChoice } from './useHubChoice'

/** Which rotations are on screen: v1's useHubListing without owners; on the Unmigrated tab, v1's own rows (`v1Comps`). */
export function useSimHub(rotations: HubRotation[], v1: V1List, characters: SiteCharacter[]) {
  const choice = useHubChoice()
  const byId = useMemo(() => new Map(characters.map((character) => [character.id, character])), [characters])
  const own = pickedRows(ofTab(rotations, choice.tab), choice, byId)
  const onV1 = choice.tab === 'unmigrated'
  const fromV1 = pickedRows(onV1 ? ofPick(v1, choice.v1Pick) : [], choice, byId)
  const { terms, listed, groups, selected } = onV1 ? fromV1 : own

  return {
    ...choice,
    counts: {
      ...(Object.fromEntries(HUB_TABS.map(({ key }) => [key, ofTab(rotations, key).length])) as Record<
        HubTab,
        number
      >),
      unmigrated: v1.unmigrated.length,
    },
    hasTerms: terms.length > 0,
    total: listed.length,
    groups,
    selected,
    comps: buildComps(own.shown, byId),
    v1Comps: v1CompsOf(fromV1.shown, byId),
  }
}
