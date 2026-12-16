import { useMemo } from 'react'
import type { SiteCharacter } from '@/lib/siteCharacter'
import { HUB_TABS, buildComps, ofTab, pickedRows, type HubRotation, type HubTab } from './simHubFormat'
import { useHubChoice } from './useHubChoice'

/** Which rotations are on screen: v1's useHubListing without owners. */
export function useSimHub(rotations: HubRotation[], characters: SiteCharacter[]) {
  const choice = useHubChoice()
  const byId = useMemo(() => new Map(characters.map((character) => [character.id, character])), [characters])
  const { terms, listed, groups, selected, shown } = pickedRows(ofTab(rotations, choice.tab), choice, byId)

  return {
    ...choice,
    counts: Object.fromEntries(HUB_TABS.map(({ key }) => [key, ofTab(rotations, key).length])) as Record<
      HubTab,
      number
    >,
    hasTerms: terms.length > 0,
    total: listed.length,
    groups,
    selected,
    comps: buildComps(shown, byId),
  }
}
