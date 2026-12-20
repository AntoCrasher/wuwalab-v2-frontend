import { useState } from 'react'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { holds } from '@/lib/account'
import { v1ListPath, type V1List } from '@/lib/unmigrated'
import { LoadGate, SimPageTabs, useJson, useSession, usePublish, useSiteCharacters } from '@/ui'
import { HubColumnsHeader } from './HubColumnsHeader'
import { HubEmpty } from './HubEmpty'
import { HubNewRotation } from './HubNewRotation'
import { HubRail } from './HubRail'
import { HubRows } from './HubRows'
import { HubTabBar } from './HubTabBar'
import { fetchRotations, listPath } from './simHubApi'
import type { HubRotation } from './simHubFormat'
import { useHubRename } from './useHubRename'
import { useHubRowActions } from './useHubRowActions'
import { UnmigratedChips } from './unmigrated/UnmigratedChips'
import { UnmigratedRows } from './unmigrated/UnmigratedRows'
import { useV1Teams } from './unmigrated/useV1Teams'
import { useSimHub } from './useSimHub'
import './simHub.css'
import './simHubRows.css'

type HubProps = {
  initial: HubRotation[]
  v1: V1List
  roster: RosterCharacter[]
  types: string[]
  all: boolean
  moderator: boolean
}

function Hub({ initial, v1: fromV1, roster, types, all, moderator }: HubProps) {
  const [rotations, setRotations] = useState(initial)
  const { v1, portable } = useV1Teams(fromV1, roster)
  const hub = useSimHub(rotations, v1, useSiteCharacters(roster))
  const [busyId, setBusyId] = useState<number | null>(null)
  const rename = useHubRename(setBusyId, setRotations)
  const refetch = async () => setRotations(await fetchRotations(all))
  const publishing = usePublish(() => void refetch())
  const actions = useHubRowActions({ refetch, setBusyId, setLeadId: hub.setLeadId })
  const isEmpty = hub.comps.length === 0 && hub.v1Comps.length === 0
  return (
    <div className="hub-layout">
      <HubRail
        groups={hub.groups}
        total={hub.total}
        selected={hub.selected}
        onPick={hub.setLeadId}
        sort={hub.sort}
        onSort={hub.setSort}
      />
      <div className="hub-content">
        <HubTabBar
          tab={hub.tab}
          onTab={hub.setTab}
          counts={hub.counts}
          all={all}
          moderator={moderator}
          hasV1={fromV1.unmigrated.length + fromV1.changed.length > 0}
        />
        {hub.tab === 'unmigrated' && (
          <UnmigratedChips v1={v1} pick={hub.v1Pick} onPick={hub.setV1Pick} portable={portable} />
        )}
        {(!isEmpty || hub.hasTerms) && <HubColumnsHeader query={hub.query} onQuery={hub.setQuery} />}
        <div className="hub-rows">
          <HubRows comps={hub.comps} row={{ types, rename, actions, publishing }} busyId={busyId} />
          <UnmigratedRows comps={hub.v1Comps} changed={hub.v1Pick === 'changed'} />
          {isEmpty && (
            <HubEmpty
              tab={hub.tab}
              search={hub.hasTerms ? hub.query.trim() : null}
              onClear={() => hub.setQuery('')}
            />
          )}
        </div>
      </div>
      {publishing.dialog}
    </div>
  )
}

/** until v1's list is in, and when it cannot be read: the hub does not wait for it */
const NO_V1: V1List = { unmigrated: [], ported: [], changed: [] }

/** v1's simulator hub (SimHub): the saved rotations by team, and the way into the editor at /sim/new. */
export function SimHubPage({ everyone = false }: { everyone?: boolean }) {
  const moderator = holds(useSession().user, 'moderator')
  const all = everyone && moderator
  const rotations = useJson<HubRotation[]>(listPath(all))
  const v1 = useJson<V1List>(v1ListPath(all))
  const roster = useJson<RosterCharacter[]>('/api/characters')
  const types = useJson<string[]>('/api/rotations/types')
  return (
    <div className="container hub-page">
      <SimPageTabs active="rotations" />
      <HubNewRotation />
      <LoadGate loaded={rotations}>
        {(list) => (
          <LoadGate loaded={roster}>
            {(cast) => (
              <LoadGate loaded={types}>
                {(typeList) => (
                  <Hub
                    key={rotations.state === 'ready' ? rotations.path : ''}
                    initial={list}
                    v1={v1.state === 'ready' ? v1.data : NO_V1}
                    roster={cast}
                    types={typeList}
                    all={all}
                    moderator={moderator}
                  />
                )}
              </LoadGate>
            )}
          </LoadGate>
        )}
      </LoadGate>
    </div>
  )
}
