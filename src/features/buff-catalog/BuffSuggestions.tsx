import type { BuffEntry, BuffScope, BuffSuggestion } from '@/lib/buffTypes'
import { Button } from '@/ui'

/** v1's BuffScope: Self and SelfActive are the character's own, the rest (Team, Active, ...) reach the team. */
function scopeOf(v1: string | null): BuffScope {
  return v1 === null || v1.startsWith('Self') ? 'player' : 'team'
}

/** What a v1 kit called the id, with a button that copies it into the form to check: never a name by itself. */
export function BuffSuggestions({
  suggestions,
  onUse,
}: {
  suggestions: BuffSuggestion[]
  onUse: (entry: BuffEntry) => void
}) {
  if (suggestions.length === 0) {
    return <span className="wl-mono-dim">No v1 kit names this id.</span>
  }
  return (
    <div className="bc-suggestions">
      {suggestions.map((one) => (
        <div key={`${one.source}:${one.line}`} className="bc-suggestion">
          <div className="bc-suggestion-head">
            <span className="bc-name">{one.label ?? <code>{one.labelCode}</code>}</span>
            <span className="wl-mono-dim">
              {one.category ?? 'no category'} · {one.scope ?? 'no scope'} · {one.source}.php:{one.line}
            </span>
          </div>
          <div className="bc-effect">
            {one.description ??
              (one.descriptionCode === null ? 'no description' : <code>{one.descriptionCode}</code>)}
          </div>
          {one.condition !== null && (
            <div className="wl-mono-dim">
              picked by <code>{one.condition}</code>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            label="Use"
            onClick={() =>
              onUse({
                name: one.label ?? '',
                effect: one.description ?? '',
                source: one.category,
                notes: '',
                scope: scopeOf(one.scope),
              })
            }
          />
        </div>
      ))}
    </div>
  )
}
