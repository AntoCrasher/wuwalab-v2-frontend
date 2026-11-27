import { useState } from 'react'
import type { BuffDetail, BuffEntry } from '@/lib/buffTypes'
import { BuffFactsCard } from './BuffFactsCard'
import { BuffForm, BuffFormActions } from './BuffForm'
import { BuffSuggestions } from './BuffSuggestions'

const BLANK: BuffEntry = { name: '', effect: '', source: null, notes: '' }

type Props = {
  detail: BuffDetail
  sources: string[]
  onSave: (id: number, entry: BuffEntry) => void
  onClear: (id: number) => void
}

/** One buff: 2.5's description, the form, v1's suggestions to copy from, and the game's facts. Keyed by the buff, so the form starts fresh. */
export function BuffDetailPanel({ detail, sources, onSave, onClear }: Props) {
  const saved = detail.name ?? BLANK
  const [entry, setEntry] = useState<BuffEntry>(saved)
  const id = detail.facts.id
  return (
    <div className="bc-detail">
      <h2 className="bc-title">
        {id}
        {detail.name !== null && <span className="bc-name"> {detail.name.name}</span>}
      </h2>
      <section>
        <span className="ce-label">2.5 description</span>
        {detail.description === null ? (
          <span className="wl-mono-dim">None: added after 2.5, when the game stopped shipping them.</span>
        ) : (
          <div
            className="bc-effect"
            title="The designers' description (GeDesc) in 2.5, the last version with one. A hint: it may be out of date."
          >
            {detail.description}
          </div>
        )}
      </section>
      <section>
        <span className="ce-label">Yours</span>
        <BuffForm entry={entry} sources={sources} stackLimit={detail.facts.stackLimit} onChange={setEntry} />
        <BuffFormActions
          canSave={JSON.stringify(entry) !== JSON.stringify(saved) && entry.name.trim() !== ''}
          isSaved={detail.name !== null}
          onSave={() => onSave(id, entry)}
          onClear={() => onClear(id)}
        />
      </section>
      <section>
        <span className="ce-label">v1 suggestion</span>
        <BuffSuggestions
          suggestions={detail.suggestions}
          onUse={(next) => setEntry({ ...next, notes: entry.notes })}
        />
      </section>
      <section>
        <span className="ce-label">Game row</span>
        <BuffFactsCard facts={detail.facts} />
      </section>
    </div>
  )
}
