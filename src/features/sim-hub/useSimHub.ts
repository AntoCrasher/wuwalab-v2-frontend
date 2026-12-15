import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { SiteCharacter } from '@/lib/siteCharacter'
import {
  HUB_TABS,
  buildComps,
  filterByTerms,
  ofTab,
  railGroups,
  termsOf,
  type HubRotation,
  type HubTab,
  type RailSort,
} from './simHubFormat'

/** The tab (?tab=), the rail's character (?character=), its order (?sort=count; none: version) and the search (?q=), in the link. */
function useHubChoice() {
  const [params, setParams] = useSearchParams()
  const set = (key: string, value: string | null) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value === null || value === '') {
          next.delete(key)
        } else {
          next.set(key, value)
        }
        return next
      },
      { replace: true },
    )
  const tab = HUB_TABS.find((one) => one.key === params.get('tab'))?.key ?? 'all'
  const character = Number(params.get('character'))
  return {
    tab,
    setTab: (next: HubTab) => set('tab', next === 'all' ? null : next),
    leadId: Number.isInteger(character) && character > 0 ? character : ('all' as const),
    sort: (params.get('sort') === 'count' ? 'count' : 'version') as RailSort,
    query: params.get('q') ?? '',
    setLeadId: (next: number | 'all') => set('character', next === 'all' ? null : String(next)),
    setSort: (next: RailSort) => set('sort', next === 'version' ? null : next),
    setQuery: (next: string) => set('q', next),
  }
}

/** Which rotations are on screen: v1's useHubListing without owners. */
export function useSimHub(rotations: HubRotation[], characters: SiteCharacter[]) {
  const choice = useHubChoice()
  const byId = useMemo(() => new Map(characters.map((character) => [character.id, character])), [characters])
  const terms = termsOf(choice.query)
  const listed = filterByTerms(ofTab(rotations, choice.tab), terms, byId)
  const groups = railGroups(listed, byId, choice.sort)
  const active =
    choice.leadId === 'all' ? null : (groups.find((group) => group.lead.id === choice.leadId) ?? groups[0])
  const shown = active && terms.length === 0 ? active.rows : listed

  return {
    ...choice,
    counts: Object.fromEntries(HUB_TABS.map(({ key }) => [key, ofTab(rotations, key).length])) as Record<
      HubTab,
      number
    >,
    hasTerms: terms.length > 0,
    total: listed.length,
    groups,
    selected: active ? active.lead.id : ('all' as const),
    comps: buildComps(shown, byId),
  }
}
