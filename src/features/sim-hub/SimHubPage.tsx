import { useMemo, useState } from 'react'
import { CHARACTER_ART, thumbUrl } from '@/lib/characterArt'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { findTerm } from '@/lib/terms'
import { EmptyNote, LoadGate, useJson, useTerms } from '@/ui'
import { HubColumnsHeader } from './HubColumnsHeader'
import { HubNewRotation } from './HubNewRotation'
import { HubPageTabs } from './HubPageTabs'
import { HubRail } from './HubRail'
import { HubRotationRow } from './HubRotationRow'
import { HubTabBar } from './HubTabBar'
import { HubTeamHeader } from './HubTeamHeader'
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
          color,
          thumb: thumbUrl(CHARACTER_ART[character.id]) ?? head,
          releaseOrder: character.releaseOrder,
        }
      }),
    [roster, lists],
  )
}

type HubProps = { initial: HubRotation[]; roster: RosterCharacter[]; types: string[] }

function Hub({ initial, roster, types }: HubProps) {
  const [rotations, setRotations] = useState(initial)
  const hub = useSimHub(rotations, useHubCharacters(roster))
  const [busyId, setBusyId] = useState<number | null>(null)
  const rename = useHubRename(setBusyId, setRotations)
  const actions = useHubRowActions({ setBusyId, setRotations, setLeadId: hub.setLeadId })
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
        <HubTabBar count={rotations.length} />
        {(hub.comps.length > 0 || hub.hasTerms) && (
          <HubColumnsHeader query={hub.query} onQuery={hub.setQuery} />
        )}
        <div className="hub-rows">
          {hub.comps.map(({ key, team, rows }) => (
            <div key={key}>
              <HubTeamHeader team={team} />
              {rows.map((rotation) => (
                <HubRotationRow
                  key={rotation.id}
                  rotation={rotation}
                  types={types}
                  busy={busyId === rotation.id}
                  rename={rename}
                  actions={actions}
                />
              ))}
            </div>
          ))}
          {hub.comps.length === 0 && (
            <EmptyNote>
              {hub.hasTerms
                ? `No rotation matches "${hub.query.trim()}".`
                : 'No rotations yet - create one above.'}
            </EmptyNote>
          )}
        </div>
      </div>
    </div>
  )
}

/** v1's simulator hub (SimHub): the saved rotations by team, and the way into the editor at /sim/new. */
export function SimHubPage() {
  const rotations = useJson<HubRotation[]>('/api/rotations')
  const roster = useJson<RosterCharacter[]>('/api/characters')
  const types = useJson<string[]>('/api/rotations/types')
  return (
    <div className="container hub-page">
      <HubPageTabs />
      <HubNewRotation />
      <LoadGate loaded={rotations}>
        {(list) => (
          <LoadGate loaded={roster}>
            {(all) => (
              <LoadGate loaded={types}>
                {(typeList) => <Hub initial={list} roster={all} types={typeList} />}
              </LoadGate>
            )}
          </LoadGate>
        )}
      </LoadGate>
    </div>
  )
}
