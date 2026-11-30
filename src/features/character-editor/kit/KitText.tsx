import { useState } from 'react'
import { Button, LoadGate, Slider, useJson } from '@/ui'
import './kitText.css'

/** A kit text entry (the parser's kit-text): a skill with its values at every level, or a resonance chain node. */
type KitEntry = { source: string; id: number; name: string; text: string; values: [string, string[]][] }

const DEFAULT_LEVEL = 10

/** The entries with their values at the level, under a level slider. */
function Entries({ entries }: { entries: KitEntry[] }) {
  const levels = Math.max(1, ...entries.flatMap((entry) => entry.values.map(([, values]) => values.length)))
  const [level, setLevel] = useState(Math.min(DEFAULT_LEVEL, levels))
  return (
    <div className="kt-body">
      <Slider
        label="Skill level"
        min={1}
        max={levels}
        step={1}
        width={220}
        valueDisplay="text"
        value={level}
        onChange={setLevel}
      />
      {entries.map((entry) => (
        <article key={`${entry.source}:${entry.id}`} className="kt-entry">
          <h4 className="kt-name">
            {entry.name}
            <span className="kt-source">
              {entry.source === 'chain' ? 'Resonance chain' : `Skill ${entry.id}`}
            </span>
          </h4>
          <p className="kt-text">{entry.text}</p>
          {entry.values.length > 0 && (
            <dl className="kt-values">
              {entry.values.map(([label, values]) => (
                <div key={label} className="kt-value">
                  <dt>{label}</dt>
                  <dd>{values[level - 1] ?? values.at(-1) ?? ''}</dd>
                </div>
              ))}
            </dl>
          )}
        </article>
      ))}
    </div>
  )
}

function Loaded({ characterId }: { characterId: number }) {
  const loaded = useJson<KitEntry[]>(`/api/admin/characters/${characterId}/kit-text`)
  return (
    <LoadGate inline loaded={loaded}>
      {(entries) => <Entries entries={entries} />}
    </LoadGate>
  )
}

/** The character's whole kit text as the game writes it (skills with their values at a level, then its chain), to read. */
export function KitText({ characterId }: { characterId: number }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="fb-section">
      <div className="edit-field">
        <span className="ce-label">Kit text</span>
        <Button label={open ? 'Hide' : 'Show'} variant="ghost" size="sm" onClick={() => setOpen(!open)} />
      </div>
      {open && <Loaded characterId={characterId} />}
    </div>
  )
}
