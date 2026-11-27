import type { CharacterFrames } from '@/lib/frameTypes'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { AdminBack, AdminPage, LoadGate, PageHeader, Tooltip } from '@/ui'
import { CharacterColor, CharacterTabs } from './adminShared'
import { CANCEL_FLAGS } from './cancels/cancelFlags'
import { CancelRow } from './cancels/CancelRow'
import { useKeptJson } from './useKeptJson'
import './character.css'
import './cancels/cancels.css'

/**
 * Every ability of the character, swap-in versions too (they cancel differently from their attack), each with its
 * flags; a flag saved refetches the list.
 */
function CancelList({ character }: { character: RosterCharacter }) {
  const { loaded, data, refetch } = useKeptJson<CharacterFrames>(`/api/admin/cancels/${character.id}`)
  if (data === null) {
    return <LoadGate loaded={loaded}>{() => null}</LoadGate>
  }
  return (
    <CharacterColor character={character}>
      <div className="cx-table">
        <div className="cx-grid cx-head">
          <span className="cx-name-head">Ability</span>
          <Tooltip content="v1's total frames: where the chain opens, else EndSkill, else the end">
            <span>Total</span>
          </Tooltip>
          <Tooltip content="The earliest cancel that loses no hit: the latest commit">
            <span>Cancel</span>
          </Tooltip>
          <Tooltip content="The priority it casts with: what an incoming ability needs over it to cancel it">
            <span>Priority</span>
          </Tooltip>
          {CANCEL_FLAGS.map(([flag, label, hint]) => (
            <Tooltip key={flag} content={hint}>
              <span>{label}</span>
            </Tooltip>
          ))}
        </div>
        {data.abilities.map((ability) => (
          <CancelRow
            key={ability.abilityId}
            characterId={character.id}
            ability={ability}
            onChanged={refetch}
          />
        ))}
      </div>
    </CharacterColor>
  )
}

/** Which cancels each ability offers, with what a cancel weighs there: priority, commits, the earliest cancel. */
export function AdminCancelsPage() {
  return (
    <AdminPage>
      <AdminBack to="/admin" label="Admin" />
      <PageHeader kicker="Admin" title="Cancels">
        The cancels each ability offers. Open one for its priority changes, the earliest cancel that loses no
        hit, each hit&apos;s commit, and its frame track.
      </PageHeader>
      <CharacterTabs>{(character) => <CancelList key={character.id} character={character} />}</CharacterTabs>
    </AdminPage>
  )
}
