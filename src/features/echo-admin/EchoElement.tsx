import { sendJson } from '@/lib/api'
import type { RosterEcho } from '@/lib/echoRosterTypes'
import { GridSelect, toastError, useTerms } from '@/ui'

/** the choice that leaves the import's element */
const FOLLOW = ''

/**
 * An echo's element. The import reads it from the echo's own damage rows; where that is wrong, the element picked
 * here replaces it (an import never touches the pick), on the Echoes page and everywhere else.
 */
export function EchoElement({ echo, onSaved }: { echo: RosterEcho; onSaved: () => void }) {
  const { lists } = useTerms()
  const terms = lists.find((list) => list.list === 'element')?.terms ?? []
  const imported =
    terms.find((term) => term.id === echo.importedElement)?.name ?? String(echo.importedElement)
  const own = echo.element !== echo.importedElement
  const set = (element: number | null) => {
    sendJson('PUT', `/api/admin/echoes/${echo.id}/element`, { element })
      .then(onSaved)
      .catch((failure: unknown) => toastError('Could not save the element', failure))
  }
  return (
    <span className={own ? 'echo-element is-set' : 'echo-element'}>
      <GridSelect
        label={`Element of ${echo.name}`}
        value={own ? String(echo.element) : FOLLOW}
        options={[
          { value: FOLLOW, label: `Import: ${imported}` },
          ...terms.map((term) => ({ value: String(term.id), label: term.name })),
        ]}
        onChange={(value) => set(value === FOLLOW ? null : Number(value))}
      />
    </span>
  )
}
