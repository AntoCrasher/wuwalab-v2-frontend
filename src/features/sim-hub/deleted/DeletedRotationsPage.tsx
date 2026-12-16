import { useMemo } from 'react'
import { holds } from '@/lib/account'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { LoadGate, SimPageTabs, Tab, TabList, useJson, useSession, useSiteCharacters } from '@/ui'
import { HubColumnsHeader } from '../HubColumnsHeader'
import { HubRail } from '../HubRail'
import { HubViewChips } from '../HubViewChips'
import { byTeam, pickedRows } from '../simHubFormat'
import { useHubChoice } from '../useHubChoice'
import { DELETED_PATH, type DeletedRotation } from './deletedRotations'
import { DeletedRows } from './DeletedRows'
import { useDeletedActions } from './useDeletedActions'
import '../simHub.css'
import '../simHubRows.css'

function Intro() {
  return (
    <div className="hub-new">
      <div className="hub-new-body">
        <div className="hub-new-label">Deleted rotations</div>
        <div className="hub-new-desc">
          Rotations you deleted stay here for 30 days, then go for good. Restore one to put it back in your
          list as it was.
        </div>
      </div>
    </div>
  )
}

type Props = { initial: DeletedRotation[]; roster: RosterCharacter[]; moderator: boolean }

function Deleted({ initial, roster, moderator }: Props) {
  const actions = useDeletedActions(initial)
  const choice = useHubChoice()
  const characters = useSiteCharacters(roster)
  const byId = useMemo(() => new Map(characters.map((one) => [one.id, one])), [characters])
  const { listed, groups, selected, shown } = pickedRows(actions.rows, choice, byId)
  return (
    <div className="hub-layout">
      <HubRail
        groups={groups}
        total={listed.length}
        selected={selected}
        onPick={choice.setLeadId}
        sort={choice.sort}
        onSort={choice.setSort}
      />
      <div className="hub-content">
        <div className="hub-tabs">
          <TabList value="deleted" onChange={() => undefined} size="sm">
            <Tab
              value="deleted"
              label="Deleted"
              endContent={<span className="wl-chip-n">{actions.rows.length}</span>}
            />
          </TabList>
          <HubViewChips view="deleted" moderator={moderator} />
        </div>
        {actions.rows.length > 0 && (
          <HubColumnsHeader query={choice.query} onQuery={choice.setQuery} date="Deleted" />
        )}
        <div className="hub-rows">
          <DeletedRows
            comps={byTeam(shown, byId)}
            actions={actions}
            query={choice.query}
            onClear={() => choice.setQuery('')}
          />
        </div>
      </div>
    </div>
  )
}

/** v1's deleted rotations, laid out as the hub: restorable for 30 days. */
export function DeletedRotationsPage() {
  const moderator = holds(useSession().user, 'moderator')
  const rotations = useJson<DeletedRotation[]>(DELETED_PATH)
  const roster = useJson<RosterCharacter[]>('/api/characters')
  return (
    <div className="container hub-page">
      <SimPageTabs active="rotations" />
      <Intro />
      <LoadGate loaded={rotations}>
        {(list) => (
          <LoadGate loaded={roster}>
            {(cast) => <Deleted initial={list} roster={cast} moderator={moderator} />}
          </LoadGate>
        )}
      </LoadGate>
    </div>
  )
}
