import { useMemo, useState } from 'react'
import { CHARACTER_ART, thumbUrl } from '@/lib/characterArt'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { findTerm } from '@/lib/terms'
import { holds } from '@/lib/account'
import { LoadGate, SimPageTabs, useJson, useSession, usePublish, useTerms } from '@/ui'
import { HubColumnsHeader } from './HubColumnsHeader'
import { HubEmpty } from './HubEmpty'
import { HubNewRotation } from './HubNewRotation'
import { HubRail } from './HubRail'
import { HubRows } from './HubRows'
import { HubTabBar } from './HubTabBar'
import { fetchRotations, listPath } from './simHubApi'
import type { HubCharacter, HubRotation } from './simHubFormat'
import { useHubRename } from './useHubRename'
import { useHubRowActions } from './useHubRowActions'
import { useSimHub } from './useSimHub'
import './simHub.css'
import './simHubRows.css'

function useHubCharacters(roster: RosterCharacter[]): HubCharacter[] {
  const { lists } = useTerms()
  return useMemo(
    () =>
      roster.map((character) => {
        const color = character.color ?? findTerm(lists, 'element', character.element)?.color
        if (color === undefined) {
          throw new Error(`element ${character.element} has no color`)
        }
        const head = character.headIcon === null ? null : `/images/game/${character.headIcon}.webp`
        return {
          id: character.id,
          name: character.name,
          railName: character.shortName ?? character.name,
          color,
          thumb: thumbUrl(CHARACTER_ART[character.id]) ?? head,
          releaseOrder: character.releaseOrder,
        }
      }),
    [roster, lists],
  )
}

type HubProps = {
  initial: HubRotation[]
  roster: RosterCharacter[]
  types: string[]
  all: boolean
  moderator: boolean
}

function Hub({ initial, roster, types, all, moderator }: HubProps) {
  const [rotations, setRotations] = useState(initial)
  const hub = useSimHub(rotations, useHubCharacters(roster))
  const [busyId, setBusyId] = useState<number | null>(null)
  const rename = useHubRename(setBusyId, setRotations)
  const refetch = async () => setRotations(await fetchRotations(all))
  const publishing = usePublish(() => void refetch())
  const actions = useHubRowActions({ refetch, setBusyId, setLeadId: hub.setLeadId })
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
        <HubTabBar tab={hub.tab} onTab={hub.setTab} counts={hub.counts} all={all} moderator={moderator} />
        {(hub.comps.length > 0 || hub.hasTerms) && (
          <HubColumnsHeader query={hub.query} onQuery={hub.setQuery} />
        )}
        <div className="hub-rows">
          <HubRows comps={hub.comps} row={{ types, rename, actions, publishing }} busyId={busyId} />
          {hub.comps.length === 0 && (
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

/** v1's simulator hub (SimHub): the saved rotations by team, and the way into the editor at /sim/new. */
export function SimHubPage({ everyone = false }: { everyone?: boolean }) {
  const moderator = holds(useSession().user, 'moderator')
  const all = everyone && moderator
  const rotations = useJson<HubRotation[]>(listPath(all))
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
