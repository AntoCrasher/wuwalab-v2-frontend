import { AdminBack, AdminPage, EmptyNote, PageHeader } from '@/ui'
import { BuffDetailPanel } from './BuffDetailPanel'
import { BuffFilters, BuffRows } from './BuffList'
import { useBuffCatalog } from './useBuffCatalog'
import './buffCatalog.css'

export function BuffCatalogPage() {
  const catalog = useBuffCatalog()

  return (
    <AdminPage>
      <AdminBack />
      <PageHeader kicker="Admin · Game data" title="Buff catalog">
        Name a buff and write what it does; the sim and the frame data show it wherever the buff is. v1's
        names are suggestions to check, not answers.
      </PageHeader>
      <div className="bc-layout">
        <div className="bc-list">
          <BuffFilters
            query={catalog.query}
            onQuery={catalog.setQuery}
            filter={catalog.filter}
            onFilter={catalog.setFilter}
            character={catalog.character}
            characters={catalog.search.characters}
            onCharacter={catalog.setCharacter}
            weapon={catalog.weapon}
            weapons={catalog.search.weapons}
            onWeapon={catalog.setWeapon}
            echo={catalog.echo}
            echoes={catalog.search.echoes}
            onEcho={catalog.setEcho}
          />
          <BuffRows buffs={catalog.search.buffs} picked={catalog.picked} onPick={catalog.setPicked} />
        </div>
        {catalog.detail === null ? (
          <EmptyNote>Pick a buff.</EmptyNote>
        ) : (
          <BuffDetailPanel
            key={`${catalog.detail.facts.id}:${JSON.stringify(catalog.detail.name)}`}
            detail={catalog.detail}
            sources={catalog.search.sources}
            onSave={catalog.save}
            onClear={catalog.clear}
          />
        )}
      </div>
    </AdminPage>
  )
}
