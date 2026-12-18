import { useState } from 'react'
import type { AbilitySummary } from '@/lib/adminTypes'
import { sendJson } from '@/lib/api'
import { Tab, TabList, useUrlParam } from '@/ui'
import { Button, EmptyNote, toastError } from '@/ui'
import { AbilityRow } from './AbilityRow'
import { DropdownOrderList } from './DropdownOrderList'
import { LedgerBar } from './LedgerBar'
import { ReorderRow } from './ReorderRow'
import './abilityLedger.css'
import { useReorder } from './useReorder'

const HEADERS = ['Name', 'Genre', 'Steps', 'Hits', 'Length', 'First hit', 'Cooldown', 'Priority', 'Skill']

type Props = { characterId: number; abilities: AbilitySummary[]; onChanged: () => void }

/** The character's swap-in abilities: what an attack's Swap-in version select offers. */
function swapInsOf(abilities: AbilitySummary[]) {
  return abilities
    .filter((ability) => ability.castBy === 'swap_in')
    .map((ability) => ({ id: ability.id, name: ability.name }))
}

function LedgerHead() {
  return (
    <div className="ability-grid-row ath-row">
      <div className="ath" />
      {HEADERS.map((label) => (
        <div key={label} className={label === 'Name' ? 'ath ath-name' : 'ath'}>
          {label}
        </div>
      ))}
      <div className="ath" />
    </div>
  )
}

type LedgerPage = 'abilities' | 'dropdown'

/** in order: the first is the bare link */
const LEDGER_PAGES: readonly LedgerPage[] = ['abilities', 'dropdown']

/** The character's abilities: the ledger, and the order the sim's skill dropdown lists them in (`?list=dropdown`). */
export function AbilityLedger(props: Props) {
  const [page, setPage] = useUrlParam<LedgerPage>('list', 'abilities', LEDGER_PAGES)
  return (
    <>
      <div className="ability-pages">
        <TabList value={page} onChange={(next) => setPage(next as LedgerPage)} size="sm">
          <Tab value="abilities" label="Abilities" />
          <Tab value="dropdown" label="Dropdown order" />
        </TabList>
      </div>
      {page === 'abilities' ? (
        <AbilitiesPage {...props} />
      ) : (
        <DropdownOrderList characterId={props.characterId} />
      )}
    </>
  )
}

function AbilitiesPage({ characterId, abilities, onChanged }: Props) {
  const [filter, setFilter] = useUrlParam<string>('q', '')
  const [reordering, setReordering] = useState(false)
  const { rowDrag, dropOf } = useReorder(
    abilities.map((ability) => ability.id),
    `/api/admin/characters/${characterId}/ability-order`,
    onChanged,
  )
  const wanted = reordering ? '' : filter.trim().toLowerCase()
  const shown = abilities.filter((ability) => ability.name.toLowerCase().includes(wanted))
  const swapIns = swapInsOf(abilities)

  function add() {
    sendJson('POST', `/api/admin/characters/${characterId}/abilities`, { name: 'New ability' })
      .then(onChanged)
      .catch((failure: unknown) => toastError('Could not add the ability', failure))
  }

  return (
    <>
      <LedgerBar filter={filter} reordering={reordering} onFilter={setFilter} onReordering={setReordering} />
      <div className="ability-section">
        <LedgerHead />
        {shown.map((ability) =>
          reordering ? (
            <ReorderRow
              key={ability.id}
              ability={ability}
              drag={rowDrag(ability.id)}
              drop={dropOf(ability.id)}
            />
          ) : (
            <AbilityRow
              key={ability.id}
              characterId={characterId}
              ability={ability}
              joinedName={abilities.find((one) => one.id === ability.joined)?.name}
              swapIns={swapIns}
              onChanged={onChanged}
            />
          ),
        )}
        {shown.length === 0 && <EmptyNote>No ability matches that.</EmptyNote>}
        <div className="ability-add-row">
          <Button variant="ghost" size="sm" label="+ Ability" onClick={add} />
        </div>
      </div>
    </>
  )
}
