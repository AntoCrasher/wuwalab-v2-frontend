import { Navigate, useLocation } from 'react-router-dom'
import { EDITOR_PARAMS } from '@/features/sim/editorParams'
import { SimHubPage } from '@/features/sim-hub/SimHubPage'

/** /sim is the hub; a link from when the editor lived there (any of its query parameters) goes on to /sim/new. */
export function SimEntry({ everyone = false }: { everyone?: boolean }) {
  const { search } = useLocation()
  const params = new URLSearchParams(search)
  if (EDITOR_PARAMS.some((key) => params.has(key))) {
    return <Navigate to={`/sim/new${search}`} replace />
  }
  return <SimHubPage everyone={everyone} />
}
