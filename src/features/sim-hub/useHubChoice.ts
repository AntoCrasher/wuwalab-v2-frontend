import { useSearchParams } from 'react-router-dom'
import { HUB_TABS, type HubTab, type RailSort } from './simHubFormat'
import { V1_PICKS, type V1Pick } from './unmigrated/v1Picks'

/** The tab (?tab=), which of v1's rotations (?v1=), the rail's character (?character=), its order (?sort=count; none: version) and the search (?q=), in the link. */
export function useHubChoice() {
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
    v1Pick: V1_PICKS.find((one) => one === params.get('v1')) ?? ('all' as const),
    setV1Pick: (next: V1Pick) => set('v1', next === 'all' ? null : next),
    leadId: Number.isInteger(character) && character > 0 ? character : ('all' as const),
    sort: (params.get('sort') === 'count' ? 'count' : 'version') as RailSort,
    query: params.get('q') ?? '',
    setLeadId: (next: number | 'all') => set('character', next === 'all' ? null : String(next)),
    setSort: (next: RailSort) => set('sort', next === 'version' ? null : next),
    setQuery: (next: string) => set('q', next),
  }
}
