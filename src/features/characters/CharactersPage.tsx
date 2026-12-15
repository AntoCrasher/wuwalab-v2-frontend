import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useUrlParam } from '@/ui'
import type { RosterCharacter } from '@/lib/rosterTypes'
import { EmptyPanel, LoadGate, useJson } from '@/ui'
import { CharacterCard } from './CharacterCard'
import { cardsOf, isTab, tabOf, TABS, type RosterCard, type RosterTab } from './roster'
import { RosterTabs, RosterToolbar, type Sort } from './RosterBar'
import './characters.css'

/** The tab, sort and element in the link, so a filtered roster can be sent; the name filter stays local. */
function useRosterChoice() {
  const [params, setParams] = useSearchParams()
  const set = (key: string, value: string | null) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value === null) {
          next.delete(key)
        } else {
          next.set(key, value)
        }
        return next
      },
      { replace: true },
    )
  const tab = params.get('tab')
  const element = params.get('element')
  return {
    tab: isTab(tab) ? tab : 'five',
    sort: (params.get('sort') === 'az' ? 'az' : 'latest') as Sort,
    element: element === null ? null : Number(element),
    setTab: (next: RosterTab) => set('tab', next === 'five' ? null : next),
    setSort: (next: Sort) => set('sort', next === 'latest' ? null : next),
    setElement: (next: number | null) => set('element', next === null ? null : String(next)),
  }
}

function Roster({ cards }: { cards: RosterCard[] }) {
  const choice = useRosterChoice()
  const [query, setQuery] = useUrlParam<string>('q', '')
  const counts = Object.fromEntries(
    TABS.map((tab) => [tab.key, cards.filter((card) => tabOf(card) === tab.key).length]),
  )
  const elements = useMemo(
    () => [...new Set(cards.map((card) => card.element))].sort((a, b) => a - b),
    [cards],
  )
  const needle = query.trim().toLowerCase()
  const shown = cards.filter(
    (card) =>
      tabOf(card) === choice.tab &&
      (needle === '' || card.name.toLowerCase().includes(needle)) &&
      (choice.element === null || card.element === choice.element),
  )
  const sorted = choice.sort === 'az' ? [...shown].sort((a, b) => a.name.localeCompare(b.name)) : shown
  return (
    <>
      <RosterTabs
        tabs={TABS}
        counts={counts as Record<RosterTab, number>}
        tab={choice.tab}
        onTab={choice.setTab}
        sort={choice.sort}
        onSort={choice.setSort}
      />
      <RosterToolbar
        noun="characters"
        query={query}
        onQuery={setQuery}
        elements={elements}
        element={choice.element}
        onElement={choice.setElement}
      />
      {sorted.length === 0 ? (
        <EmptyPanel title="No characters found" detail="Try another name or clear the filters." />
      ) : (
        <div className="char-grid">
          {sorted.map((card) => (
            <CharacterCard key={card.id} card={card} />
          ))}
        </div>
      )}
    </>
  )
}

/** v1's /characters: every playable character, the implemented ones open their frame data. */
export function CharactersPage() {
  const loaded = useJson<RosterCharacter[]>('/api/characters')
  return (
    <div className="roster-page">
      <div className="roster-hdr">
        <div className="roster-kicker">Wuthering Waves roster</div>
        <h1 className="roster-title">Characters</h1>
        <div className="roster-sub">Base stats and frame data for every implemented character.</div>
      </div>
      <LoadGate loaded={loaded}>{(characters) => <Roster cards={cardsOf(characters)} />}</LoadGate>
    </div>
  )
}
